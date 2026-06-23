import { useEffect, useRef, useState, type CSSProperties, type ChangeEvent } from 'react';
import { SoundController } from './audio';
import {
  applyCustomWordQuestions,
  BUILT_IN_BANKS,
  CSV_TEMPLATE,
  parseWordQuestionCsv,
  validateWordQuestions,
} from './data/wordBanks';
import {
  answerQuestion,
  createGameState,
  isWhiteHeat,
  scoreLead,
  type Difficulty,
  type GameState,
  type TeamId,
} from './game';
import { listWordBanks, loadSettings, saveSettings, saveWordBank } from './storage';
import { PrimaryButton } from './ui/PrimaryButton';
import { ScreenFrame } from './ui/ScreenFrame';

type Screen = 'home' | 'difficulty' | 'settings' | 'countdown' | 'pk' | 'result';

type SettingsState = {
  music: boolean;
  sound: boolean;
  uploadedFileName: string;
  message: string;
};

const difficulties: Array<{
  id: Difficulty;
  title: string;
  description: string;
  level: string;
}> = [
  {
    id: 'easy',
    title: '简单',
    description: '小学英文词汇，适合热身和低龄课堂。',
    level: '小学',
  },
  {
    id: 'medium',
    title: '中等',
    description: '初中英文词汇，适合常规课堂 PK。',
    level: '初中',
  },
  {
    id: 'hard',
    title: '困难',
    description: '高中英文词汇，适合挑战赛和高年级。',
    level: '高中',
  },
];

const teamNames: Record<TeamId, string> = {
  red: '左队',
  blue: '右队',
};

export function App() {
  const initialSettings = loadSettings();
  const [screen, setScreen] = useState<Screen>('home');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialSettings.difficulty);
  const [settings, setSettings] = useState<SettingsState>({
    music: !initialSettings.muted,
    sound: !initialSettings.muted,
    uploadedFileName: '',
    message: '使用内置三套 100 题词库',
  });
  const [banks, setBanks] = useState(BUILT_IN_BANKS);
  const [game, setGame] = useState<GameState | null>(null);
  const [now, setNow] = useState(Date.now());
  const [countdown, setCountdown] = useState(3);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const soundRef = useRef<SoundController | null>(null);

  useEffect(() => {
    soundRef.current = new SoundController({
      muted: !settings.sound,
      musicEnabled: settings.music,
      volume: 0.82,
    });
    return () => soundRef.current?.close();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadUploadedBanks() {
      try {
        const savedBanks = await listWordBanks();
        if (cancelled || savedBanks.length === 0) return;

        const nextBanks = { ...BUILT_IN_BANKS };
        let loadedQuestionCount = 0;
        const latest = [...savedBanks].sort((a, b) => b.updatedAt - a.updatedAt)[0];

        for (const bank of savedBanks) {
          if (!isDifficulty(bank.id)) continue;
          const result = validateWordQuestions(bank.questions);
          if (!result.valid) continue;
          nextBanks[bank.id] = bank.questions;
          loadedQuestionCount += bank.questions.length;
        }

        if (loadedQuestionCount === 0) return;
        setBanks(nextBanks);
        setSettings((current) => ({
          ...current,
          uploadedFileName: latest?.name.split('-').slice(0, -1).join('-') || latest?.name || '',
          message: `已加载本机自定义题库 ${loadedQuestionCount} 道题。`,
        }));
      } catch {
        if (!cancelled) {
          setSettings((current) => ({
            ...current,
            message: '使用内置三套 100 题词库',
          }));
        }
      }
    }

    loadUploadedBanks();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    soundRef.current?.setMuted(!settings.sound);
    soundRef.current?.setMusicEnabled(settings.music);
    saveSettings({ difficulty, muted: !settings.sound });
  }, [difficulty, settings.music, settings.sound]);

  useEffect(() => {
    if (screen !== 'pk' || !game || game.status === 'finished') return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [screen, game]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [screen]);

  useEffect(() => {
    if (screen !== 'countdown') return;
    setCountdown(3);
    const started = Date.now();
    const timer = window.setInterval(() => {
      const next = 3 - Math.floor((Date.now() - started) / 1_000);
      if (next <= 0) {
        window.clearInterval(timer);
        startPk();
      } else {
        setCountdown(next);
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [screen]);

  function startCountdown() {
    soundRef.current?.unlock();
    soundRef.current?.play('click');
    if (settings.music) {
      soundRef.current?.startMusic();
    }
    setScreen('countdown');
  }

  function startPk() {
    const questions = banks[difficulty];
    setGame(createGameState({ questions, difficulty, startedAt: Date.now() }));
    setNow(Date.now());
    setScreen('pk');
  }

  function exitToHome() {
    setGame(null);
    setScreen('home');
  }

  function handleAnswer(teamId: TeamId, selectedMeaning: string) {
    if (!game) return;
    soundRef.current?.unlock();
    const next = answerQuestion(game, { teamId, selectedMeaning, now: Date.now() });
    if (next === game) return;
    setGame(next);
    soundRef.current?.play(next.lastAnswer?.correct ? 'correct' : 'wrong');
    if (next.status === 'finished') {
      soundRef.current?.play('win');
      window.setTimeout(() => setScreen('result'), 600);
    }
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    try {
      const csv = await file.text();
      const questions = parseWordQuestionCsv(csv);
      const result = validateWordQuestions(questions);
      if (!result.valid) {
        setSettings((current) => ({
          ...current,
          uploadedFileName: file.name,
          message: `题库校验失败：${result.errors.slice(0, 3).join('；')}`,
        }));
        return;
      }

      const merged = applyCustomWordQuestions(banks, questions);
      for (const level of ['easy', 'medium', 'hard'] as const) {
        const levelQuestions = questions.filter((question) => question.difficulty === level);
        if (levelQuestions.length > 0) {
          await saveWordBank({
            id: level,
            name: `${file.name}-${level}`,
            questions: levelQuestions,
            updatedAt: Date.now(),
          });
        }
      }
      setBanks(merged.banks);
      setSettings((current) => ({
        ...current,
        uploadedFileName: file.name,
        message: `已更新 ${merged.questionCount} 道题，覆盖 ${merged.updatedLevels.length} 个难度。本机刷新后仍会保留上传记录。`,
      }));
    } catch (error) {
      setSettings((current) => ({
        ...current,
        uploadedFileName: file.name,
        message: error instanceof Error ? error.message : '题库上传失败',
      }));
    }
  }

  function downloadTemplate() {
    const blob = new Blob([`\uFEFF${CSV_TEMPLATE}`], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '单词拔河题库模板.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app-shell">
      {screen === 'home' && (
        <HomeScreen
          onStart={startCountdown}
          onDifficulty={() => setScreen('difficulty')}
          onSettings={() => setScreen('settings')}
        />
      )}

      {screen === 'difficulty' && (
        <DifficultyScreen
          difficulty={difficulty}
          onSelect={setDifficulty}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          settings={settings}
          fileInputRef={fileInputRef}
          onBack={() => setScreen('home')}
          onDownload={downloadTemplate}
          onPickFile={() => fileInputRef.current?.click()}
          onFileChange={handleFileUpload}
          onToggle={(key) => setSettings((current) => ({ ...current, [key]: !current[key] }))}
        />
      )}

      {screen === 'countdown' && (
        <ScreenFrame title="准备拔河" subtitle="倒计时结束后开始答题" className="countdown-frame">
          <section className="countdown-stage rope-countdown-stage">
            <div className="countdown-rope" aria-hidden="true" />
            <strong>{countdown}</strong>
          </section>
        </ScreenFrame>
      )}

      {screen === 'pk' && game && (
        <PkScreen
          game={game}
          now={now}
          difficulty={difficulty}
          onAnswer={handleAnswer}
          onExit={exitToHome}
        />
      )}

      {screen === 'result' && game && (
        <ResultScreen
          game={game}
          onReplay={startCountdown}
          onHome={() => setScreen('home')}
        />
      )}
    </div>
  );
}

function isDifficulty(value: string): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

function HomeScreen({
  onStart,
  onDifficulty,
  onSettings,
}: {
  onStart: () => void;
  onDifficulty: () => void;
  onSettings: () => void;
}) {
  return (
    <ScreenFrame
      title="班级拔河 英文单词 PK"
      subtitle="单词对决，拉出胜利"
      className="home-frame"
      actions={
        <PrimaryButton
          aria-label="设置"
          className="settings-icon-button"
          onClick={onSettings}
          variant="secondary"
          icon="settings"
        >
          <span className="sr-only">设置</span>
        </PrimaryButton>
      }
    >
      <section className="home-layout rope-home-layout">
        <div className="hero-panel rope-hero-panel">
          <div className="home-rope-preview" aria-hidden="true" />
        </div>
        <div className="home-copy">
          <div className="home-actions">
            <PrimaryButton onClick={onStart} wide icon="play">开始游戏</PrimaryButton>
            <PrimaryButton onClick={onDifficulty} variant="secondary" wide icon="difficulty">选择难度</PrimaryButton>
          </div>
        </div>
      </section>
    </ScreenFrame>
  );
}

function DifficultyScreen({
  difficulty,
  onSelect,
  onBack,
}: {
  difficulty: Difficulty;
  onSelect: (difficulty: Difficulty) => void;
  onBack: () => void;
}) {
  return (
    <ScreenFrame
      title="选择难度"
      subtitle="简单/中等/困难分别对应小学、初中、高中英文题"
      actions={<PrimaryButton onClick={onBack} variant="secondary" icon="home">返回主页</PrimaryButton>}
    >
      <section className="option-grid">
        {difficulties.map((item) => (
          <button
            key={item.id}
            className={`choice-card ${difficulty === item.id ? 'is-active' : ''}`}
            onClick={() => onSelect(item.id)}
          >
            <span>{item.level}</span>
            <strong>{item.title}</strong>
            <p>{item.description}</p>
          </button>
        ))}
      </section>
    </ScreenFrame>
  );
}

function SettingsScreen({
  settings,
  fileInputRef,
  onBack,
  onDownload,
  onPickFile,
  onFileChange,
  onToggle,
}: {
  settings: SettingsState;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onBack: () => void;
  onDownload: () => void;
  onPickFile: () => void;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onToggle: (key: 'music' | 'sound') => void;
}) {
  return (
    <ScreenFrame
      title="设置"
      subtitle="准备题库、音乐和答题音效"
      actions={<PrimaryButton onClick={onBack} variant="secondary" icon="home">返回主页</PrimaryButton>}
    >
      <section className="settings-layout">
        <div className="settings-panel">
          <h2>题库管理</h2>
          <p>下载 CSV 模板后填写单词、中文释义和四个选项，再上传到课堂设备。</p>
          <div className="settings-actions">
            <PrimaryButton onClick={onDownload} icon="download">下载完整 300 题模板</PrimaryButton>
            <PrimaryButton onClick={onPickFile} variant="secondary" icon="upload">上传题库文件</PrimaryButton>
          </div>
          <input
            ref={fileInputRef}
            className="visually-hidden"
            type="file"
            accept=".csv,text/csv"
            onChange={onFileChange}
          />
          <div className="upload-status">
            当前题库：{settings.uploadedFileName || '内置词库'}
            <span>{settings.message}</span>
          </div>
        </div>

        <div className="settings-panel settings-panel--compact">
          <h2>声音</h2>
          <ToggleRow label="音乐" checked={settings.music} onChange={() => onToggle('music')} />
          <ToggleRow label="音效" checked={settings.sound} onChange={() => onToggle('sound')} />
        </div>
      </section>
    </ScreenFrame>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="toggle-row">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <i aria-hidden="true" />
    </label>
  );
}

function PkScreen({
  game,
  now,
  difficulty,
  onAnswer,
  onExit,
}: {
  game: GameState;
  now: number;
  difficulty: Difficulty;
  onAnswer: (teamId: TeamId, selectedMeaning: string) => void;
  onExit: () => void;
}) {
  const elapsed = Math.max(0, now - game.startedAt);
  const whiteHeat = isWhiteHeat(game, elapsed);
  const difficultyLabel = difficulties.find((item) => item.id === difficulty)?.title ?? '中等';
  const matchPhase = getMatchPhase(elapsed);
  const recentAnswer = game.lastAnswer && now - game.lastAnswer.answeredAt < 820 ? game.lastAnswer : null;
  const correctAnswer = recentAnswer?.correct ? recentAnswer : null;
  const ropeShift = `${game.ropePosition * 8}px`;
  const pullClass = correctAnswer
    ? correctAnswer.teamId === 'red' ? 'is-pulled-left' : 'is-pulled-right'
    : '';

  return (
    <main className={`pk-screen rope-only-pk ${whiteHeat ? 'is-white-heat' : ''}`}>
      <header className="pk-topbar">
        <button className="pk-back-button" type="button" onClick={onExit}>
          返回
        </button>
        <div className="team-banner team-banner--red">
          <span>左队</span>
          <i aria-hidden="true" />
          <strong>{game.score.red}</strong>
        </div>
        <div className="pk-status">
          <span>{matchPhase.label}</span>
          <strong>{matchPhase.title}</strong>
          <small>{difficultyLabel} · 已进行 {Math.floor(elapsed / 1000)} 秒</small>
        </div>
        <div className="team-banner team-banner--blue">
          <span>右队</span>
          <i aria-hidden="true" />
          <strong>{game.score.blue}</strong>
        </div>
      </header>

      <section className="arena rope-arena">
        {whiteHeat && <div className="speed-lines" aria-hidden="true" />}
        <div
          className={`rope-line rope-line--game ${pullClass}`}
          style={{ '--rope-shift': ropeShift } as CSSProperties}
          aria-hidden="true"
        />
      </section>

      <AnswerPanel game={game} teamId="red" now={now} onAnswer={onAnswer} />
      <AnswerPanel game={game} teamId="blue" now={now} onAnswer={onAnswer} />
    </main>
  );
}

function getMatchPhase(elapsedMs: number): { label: string; title: string } {
  if (elapsedMs >= 60_000) {
    return { label: '白热化阶段', title: '白热化' };
  }

  if (elapsedMs >= 20_000) {
    return { label: '决赛阶段', title: '决赛' };
  }

  return { label: '开始阶段', title: '开始' };
}

function AnswerPanel({
  game,
  teamId,
  now,
  onAnswer,
}: {
  game: GameState;
  teamId: TeamId;
  now: number;
  onAnswer: (teamId: TeamId, selectedMeaning: string) => void;
}) {
  const stream = game.streams[teamId];
  const cooling = now < game.cooldownUntil[teamId];
  const secondsLeft = Math.ceil((game.cooldownUntil[teamId] - now) / 1000);

  return (
    <section className={`answer-zone answer-zone--${teamId === 'red' ? 'left' : 'right'} ${cooling ? 'is-cooling' : ''}`} aria-label={`${teamNames[teamId]}答题区`}>
      <div className="question-card">
        <span>{teamNames[teamId]} · 选择正确中文释义</span>
        <strong>{stream.currentQuestion.word}</strong>
        {cooling && <em>冷却 {secondsLeft}s</em>}
      </div>
      {stream.currentQuestion.options.map((option, index) => (
        <button
          key={option}
          className="answer-button"
          disabled={cooling || game.status === 'finished'}
          onClick={() => onAnswer(teamId, option)}
        >
          <span>{String.fromCharCode(65 + index)}.</span>
          {option}
        </button>
      ))}
    </section>
  );
}

function ResultScreen({
  game,
  onReplay,
  onHome,
}: {
  game: GameState;
  onReplay: () => void;
  onHome: () => void;
}) {
  return (
    <ScreenFrame title={`${teamNames[game.winner ?? 'red']}获胜！`} subtitle="胜利结算" className="result-frame rope-result-frame">
      <section className="result-layout rope-result-layout">
        <div className="result-stage rope-result-stage">
          <h2>{teamNames[game.winner ?? 'red']}获胜！</h2>
          <div className="final-score-strip">
            <span>{game.score.red}</span>
            <strong>VS</strong>
            <span>{game.score.blue}</span>
          </div>
        </div>
        <div className="result-stats">
          <div>
            <span>左队答对</span>
            <strong>{game.score.red}</strong>
          </div>
          <div>
            <span>右队答对</span>
            <strong>{game.score.blue}</strong>
          </div>
          <div>
            <span>最终分差</span>
            <strong>{Math.abs(scoreLead(game.score))}</strong>
          </div>
        </div>
      </section>
      <footer className="screen-footer">
        <PrimaryButton onClick={onReplay} icon="refresh">再来一局</PrimaryButton>
        <PrimaryButton onClick={onHome} variant="secondary" icon="home">返回主页</PrimaryButton>
      </footer>
    </ScreenFrame>
  );
}
