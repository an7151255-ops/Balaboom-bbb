import React, { useEffect, useState } from 'react';
import { AgeGroup, ProgressState, TeacherSettings, WorldId } from '../types';
import { AGE_PROFILES, WORLDS } from '../data/worlds';
import { ALL_ACTIVITIES, getActivitiesForWorldAndAge } from '../data/activities';
import {
  AUDIO_MANIFEST,
  getAudioManifestEntry,
  getCueKey,
} from '../data/audioManifest';
import { audioManager, AudioServerStatus } from '../utils/audioManager';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileAudio,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';

interface TeacherCabinetProps {
  progress: ProgressState;
  settings: TeacherSettings;
  onUpdateSettings: (next: TeacherSettings) => void;
  onSaveNote: (activityId: string, note: string) => void;
  onResetProgress: () => void;
  onBackHome: () => void;
}

export const TeacherCabinet: React.FC<TeacherCabinetProps> = ({
  progress,
  settings,
  onUpdateSettings,
  onSaveNote,
  onResetProgress,
  onBackHome,
}) => {
  const [selectedWorld, setSelectedWorld] = useState<WorldId>('lab');
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('2');
  const [audioMap, setAudioMap] = useState<Record<string, string>>({});
  const [ttsCachedKeys, setTtsCachedKeys] = useState<string[]>([]);
  const [serverStatus, setServerStatus] = useState<AudioServerStatus | null>(null);
  const [prewarmProgress, setPrewarmProgress] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const refreshAudioMap = async () => {
    const [map, cached, srv] = await Promise.all([
      audioManager.listAudioKeys(),
      audioManager.listTtsCachedKeys(),
      audioManager.refreshServerStatus(),
    ]);
    setAudioMap(map);
    setTtsCachedKeys(cached);
    setServerStatus(srv);
  };

  useEffect(() => {
    void refreshAudioMap();
  }, []);

  const activities = getActivitiesForWorldAndAge(selectedWorld, selectedAge);

  const handleUploadAudio = async (key: string, file?: File) => {
    if (!file) return;
    await audioManager.saveAudioFile(key, file);
    await refreshAudioMap();
    setStatusNote(`«${file.name}» аудиосы сақталды.`);
  };

  const handleDeleteAudio = async (key: string) => {
    await audioManager.deleteAudioFile(key);
    await refreshAudioMap();
    setStatusNote('Аудио файл өшірілді.');
  };

  const handleExportManifest = () => {
    const blob = new Blob([JSON.stringify(AUDIO_MANIFEST, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'balaboom-audio-manifest.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusNote(
      `Аудио манифесті (${AUDIO_MANIFEST.length} қазақша аудио тізімі) JSON түрінде жүктелді.`
    );
  };

  const handlePrewarmSelectedSection = async () => {
    if (!serverStatus?.geminiTtsAvailable || prewarmProgress) return;
    const keys: string[] = selectedWorld === 'lab' ? [] : [`world_${selectedWorld}`];
    activities.forEach((act) => {
      if (selectedWorld === 'lab') {
        keys.push(getCueKey(act.id, 'retry'));
      } else {
        keys.push(
          getCueKey(act.id, 'intro'),
          getCueKey(act.id, 'correct'),
          getCueKey(act.id, 'retry'),
          getCueKey(act.id, 'victory')
        );
      }
    });

    let doneCount = 0;
    let okCount = 0;
    for (const k of keys) {
      setPrewarmProgress(`Дайындалуда: ${doneCount + 1} / ${keys.length}`);
      const ok = await audioManager.prewarmAudioKey(k);
      if (ok) okCount += 1;
      doneCount += 1;
    }

    await refreshAudioMap();
    setPrewarmProgress(null);
    setStatusNote(
      `Бөлімнің ${okCount} / ${keys.length} қазақша MP3 аудиосы сервер мен браузер кэшіне сақталды.`
    );
  };

  const handleExportData = () => {
    const payload = {
      platform: 'BALABOOM – Кішкентай зерттеушілер әлемі',
      exportedAt: new Date().toISOString(),
      progress,
      settings,
      uploadedAudioFiles: audioMap,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'balaboom-teacher-report.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusNote('Есеп JSON форматында жүктелді.');
  };

  const totalActivities = ALL_ACTIVITIES.length; // 6 * 4 * 3 = 72

  return (
    <div className="min-h-[calc(100vh-72px)] bg-slate-50 px-4 py-6 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={onBackHome}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              Артқа
            </button>
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                Мұғалім кабинеті
              </h1>
              <p className="text-sm font-semibold text-slate-600">
                6 бөлім · 24 ойын · 72 жасқа бейімделген нұсқа (2, 3, 4 жас)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportData}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-display font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Деректерді экспорттау
            </button>
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-display font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Прогресті тазалау
              </button>
            ) : (
              <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1">
                <span className="text-xs font-bold text-rose-900">Тазалаймыз ба?</span>
                <button
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setStatusNote('Барлық прогресс тазаланды.');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Иә
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Жоқ
                </button>
              </div>
            )}
          </div>
        </div>

        {statusNote && (
          <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-3 text-teal-900 font-semibold text-sm">
            {statusNote}
          </div>
        )}

        {/* Positive Progress Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200">
            <div className="text-xs font-bold text-slate-500">Орындалған ойын нұсқалары</div>
            <div className="font-display font-extrabold text-3xl text-slate-900 mt-1 tabular-nums">
              {progress.completedIds.length} / {totalActivities}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200">
            <div className="text-xs font-bold text-slate-500">Жиналған жұлдыздар</div>
            <div className="font-display font-extrabold text-3xl text-amber-600 mt-1 tabular-nums">
              {progress.starsCount}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200">
            <div className="text-xs font-bold text-slate-500">Ашылған медальдар</div>
            <div className="font-display font-extrabold text-3xl text-sky-600 mt-1 tabular-nums">
              {progress.medals.length}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200">
            <div className="text-xs font-bold text-slate-500">Жүктелген аудио файлдар</div>
            <div className="font-display font-extrabold text-3xl text-teal-600 mt-1 tabular-nums">
              {Object.keys(audioMap).length}
            </div>
          </div>
        </div>

        {/* Section-by-Section Progress Breakdown */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3">
          <h2 className="font-display font-bold text-lg text-slate-900">
            6 бөлім бойынша орындау барысы
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {WORLDS.map((w) => {
              const doneInSection = ALL_ACTIVITIES.filter(
                (a) => a.worldId === w.id && progress.completedIds.includes(a.id)
              ).length;
              return (
                <div
                  key={w.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex flex-col gap-1"
                >
                  <span className="text-xs font-bold text-slate-500">{w.order}-бөлім</span>
                  <span className="font-display font-bold text-sm text-slate-900 truncate">
                    {w.title}
                  </span>
                  <span className="font-display font-extrabold text-lg text-teal-700 tabular-nums">
                    {doneInSection} / 12
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Inclusive & Accessibility Settings + Platform Welcome Audio */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 font-display font-bold text-xl text-slate-900">
              <Sliders className="w-5 h-5 text-teal-600" />
              Инклюзивті әлем және қолдау баптаулары
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Экрандағы нысан саны (Ерекше әлем)
                </label>
                <div className="flex gap-2">
                  {([2, 3, 4] as const).map((cnt) => (
                    <button
                      key={cnt}
                      onClick={() => onUpdateSettings({ ...settings, inclusiveObjectCount: cnt })}
                      className={`flex-1 py-2 rounded-xl font-bold text-sm border cursor-pointer ${
                        settings.inclusiveObjectCount === cnt
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {cnt} нысан
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Тапсырма күрделілігі
                </label>
                <div className="flex gap-1.5">
                  {(['жеңіл', 'орташа', 'кеңейтілген'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => onUpdateSettings({ ...settings, inclusiveComplexity: lvl })}
                      className={`flex-1 py-2 px-2 rounded-xl font-bold text-xs capitalize border cursor-pointer ${
                        settings.inclusiveComplexity === lvl
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-sm font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={settings.visualSupport}
                  onChange={(e) => onUpdateSettings({ ...settings, visualSupport: e.target.checked })}
                />
                Көрнекі нұсқаулық қолдауы
              </label>

              <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-sm font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={settings.audioSupport}
                  onChange={(e) => onUpdateSettings({ ...settings, audioSupport: e.target.checked })}
                />
                Автоматты дыбыстық қолдау
              </label>

              <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-sm font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={settings.calmMode}
                  onChange={(e) => onUpdateSettings({ ...settings, calmMode: e.target.checked })}
                />
                Тыныш анимация режимі
              </label>
            </div>
          </div>

          {/* Global Robot Welcome & World Audio Upload + Server TTS Status */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display font-bold text-xl text-slate-900">
                <FileAudio className="w-5 h-5 text-sky-600" />
                Қазақша аудио жүйесі (MP3 / WAV)
              </div>
              <button
                type="button"
                onClick={handleExportManifest}
                className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Аудио манифесті ({AUDIO_MANIFEST.length})
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-xs sm:text-sm space-y-1.5 text-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  Сервердегі қазақша TTS (Gemini 3.8):
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                    serverStatus?.geminiTtsAvailable
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {serverStatus?.geminiTtsAvailable
                    ? 'Белсенді (MP3 кэштеледі)'
                    : 'GEMINI_API_KEY бапталмаған (қолмен MP3/WAV жүктеуге болады)'}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                <span>
                  Дайын MP3 (/public/audio + кэш):{' '}
                  <strong className="text-slate-900">
                    {(serverStatus?.publicAudioKeys.length || 0) +
                      (serverStatus?.cachedKeys.length || 0)}{' '}
                    / {AUDIO_MANIFEST.length}
                  </strong>
                </span>
                <span>
                  Мұғалім жүктеген:{' '}
                  <strong className="text-slate-900">{Object.keys(audioMap).length}</strong>
                </span>
                <span>
                  Браузер кэші:{' '}
                  <strong className="text-slate-900">{ttsCachedKeys.length}</strong>
                </span>
              </div>
              {serverStatus?.geminiTtsAvailable && (
                <div className="pt-1.5">
                  <button
                    type="button"
                    disabled={Boolean(prewarmProgress)}
                    onClick={handlePrewarmSelectedSection}
                    className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {prewarmProgress ||
                      'Таңдалған бөлімнің қазақша MP3 аудиосын алдын ала кэштеу'}
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
              {[
                { key: 'welcome', label: 'Басты бет — Сәлемдесу аудиосы' },
                ...WORLDS.map((w) => ({ key: `world_${w.id}`, label: `Бөлім кіріспесі: ${w.title}` })),
              ].map((slot) => {
                const isReady =
                  Boolean(audioMap[slot.key]) ||
                  ttsCachedKeys.includes(slot.key) ||
                  Boolean(serverStatus?.publicAudioKeys.includes(slot.key)) ||
                  Boolean(serverStatus?.cachedKeys.includes(slot.key));
                return (
                  <div
                    key={slot.key}
                    className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      {isReady && <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />}
                      <span>{slot.label}</span>
                      {audioMap[slot.key] && (
                        <span className="ml-1 text-xs text-teal-700 font-normal">
                          ({audioMap[slot.key]})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(isReady || serverStatus?.geminiTtsAvailable) && (
                        <button
                          onClick={() => audioManager.playInstruction(slot.key)}
                          className="p-1.5 rounded-lg bg-teal-100 text-teal-800 cursor-pointer"
                          title="Тыңдау"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                      )}
                      {audioMap[slot.key] && (
                        <button
                          onClick={() => handleDeleteAudio(slot.key)}
                          className="p-1.5 rounded-lg bg-red-100 text-red-700 cursor-pointer"
                          title="Өшіру"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        Жүктеу
                        <input
                          type="file"
                          accept="audio/mp3,audio/mpeg,audio/wav,audio/*"
                          className="hidden"
                          onChange={(e) => handleUploadAudio(slot.key, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* World & 3-Age Curriculum Inspector */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap gap-2">
              {WORLDS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setSelectedWorld(w.id)}
                  className={`px-3.5 py-2 rounded-xl font-display font-bold text-sm transition-colors cursor-pointer ${
                    selectedWorld === w.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {w.order}. {w.shortTitle}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(['2', '3', '4'] as AgeGroup[]).map((ag) => (
                <button
                  key={ag}
                  onClick={() => setSelectedAge(ag)}
                  className={`px-3.5 py-1.5 rounded-lg font-display font-bold text-sm cursor-pointer ${
                    selectedAge === ag ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {AGE_PROFILES[ag].label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {activities.map((act) => {
              const isDone = progress.completedIds.includes(act.id);
              const note = progress.teacherNotes[act.id] || '';
              const stageEntries = AUDIO_MANIFEST.filter(
                (entry) => entry.activityId === act.id && entry.cueType === 'stage'
              );
              const cueSlots = [
                { type: 'intro' as const, label: 'Басталуы', key: getCueKey(act.id, 'intro') },
                { type: 'correct' as const, label: 'Дұрыс жауап', key: getCueKey(act.id, 'correct') },
                { type: 'retry' as const, label: 'Қайталау', key: getCueKey(act.id, 'retry') },
                { type: 'victory' as const, label: 'Жеңіс', key: getCueKey(act.id, 'victory') },
                ...stageEntries.map((st, idx) => ({
                  type: 'stage' as const,
                  label: `${idx + 1}-сұрақ`,
                  key: st.key,
                })),
              ];

              return (
                <div
                  key={act.id}
                  className="rounded-2xl border border-slate-200 p-5 space-y-3 bg-slate-50/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-slate-500">
                        {AGE_PROFILES[act.ageGroup].subtitle} · {act.teacherMeta.supportLevel}
                        {isDone ? ' · Орындалды' : ''}
                      </div>
                      <h3 className="font-display font-bold text-lg text-slate-900 mt-0.5">
                        {act.order}. {act.title}
                      </h3>
                    </div>
                  </div>

                  {/* Game-Specific Kazakh Audio Cue Slots */}
                  <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2">
                    <div className="text-xs font-extrabold text-slate-600">
                      Ойынның жеке қазақша аудиосы ({cueSlots.length}):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {cueSlots.map((slot) => {
                        const manifest = getAudioManifestEntry(slot.key);
                        const hasTeacherUpload = Boolean(audioMap[slot.key]);
                        const isReady =
                          hasTeacherUpload ||
                          ttsCachedKeys.includes(slot.key) ||
                          Boolean(serverStatus?.publicAudioKeys.includes(slot.key)) ||
                          Boolean(serverStatus?.cachedKeys.includes(slot.key));
                        const isManualOnlyLabCue =
                          act.worldId === 'lab' &&
                          (slot.type === 'intro' ||
                            slot.type === 'stage' ||
                            slot.type === 'correct' ||
                            slot.type === 'victory');

                        return (
                          <div
                            key={slot.key}
                            className="rounded-lg bg-slate-50 border border-slate-200 p-2 flex flex-col justify-between gap-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                                {isReady && (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                )}
                                {slot.label}
                              </span>
                              <div className="flex items-center gap-1">
                                {(isReady || (serverStatus?.geminiTtsAvailable && !isManualOnlyLabCue)) && (
                                  <button
                                    type="button"
                                    onClick={() => audioManager.playInstruction(slot.key)}
                                    className="p-1 rounded bg-teal-100 text-teal-800 cursor-pointer"
                                    title="Тыңдау"
                                  >
                                    <Play className="w-3 h-3" />
                                  </button>
                                )}
                                {hasTeacherUpload && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAudio(slot.key)}
                                    className="p-1 rounded bg-red-100 text-red-700 cursor-pointer"
                                    title="Өшіру"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                                <label className="px-2 py-0.5 rounded bg-white border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer flex items-center gap-1">
                                  <Upload className="w-3 h-3" />
                                  MP3
                                  <input
                                    type="file"
                                    accept="audio/mp3,audio/mpeg,audio/wav,audio/*"
                                    className="hidden"
                                    onChange={(e) =>
                                      handleUploadAudio(slot.key, e.target.files?.[0])
                                    }
                                  />
                                </label>
                              </div>
                            </div>
                            {manifest && (
                              <p
                                className="text-[11px] text-slate-500 leading-snug line-clamp-2"
                                title={manifest.textKk}
                              >
                                «{manifest.textKk}»
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="text-sm space-y-1.5 text-slate-700">
                    <p>
                      <strong className="text-slate-900">Оқу мақсаты:</strong>{' '}
                      {act.teacherMeta.learningObjective}
                    </p>
                    <p>
                      <strong className="text-slate-900">Дамытатын дағдылар:</strong>{' '}
                      {act.teacherMeta.developmentalSkills.join(' · ')}
                    </p>
                    <p>
                      <strong className="text-slate-900">Педагогикалық мақсаты:</strong>{' '}
                      {act.teacherMeta.educationalPurpose}
                    </p>
                    <p>
                      <strong className="text-slate-900">Мұғалімге нұсқаулық:</strong>{' '}
                      {act.teacherMeta.teacherInstructions}
                    </p>
                    <p>
                      <strong className="text-slate-900">Күтілетін нәтиже:</strong>{' '}
                      {act.teacherMeta.expectedOutcome}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Бақылау жазбасы (диагнозсыз, тек педагогикалық бақылау):
                    </label>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(e) => onSaveNote(act.id, e.target.value)}
                      placeholder="Баланың қызығушылығы мен орындау тәсілі туралы жазба..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
