import { SessionMode } from '../types';
import { CORE_MODE_CARDS, EXTRA_MODES, MODE_META } from '../lib/modes';
import { Icon } from './ui';

/** v1.8.1：每张闯关类型卡上的书级进度（百分比 + 闯到第几单元第几句） */
export interface ModeProgressInfo {
  /** 0–100：这一类型在本书里的总进度 */
  pct: number;
  /** 练过没有（哪怕只练过 1 句） */
  started: boolean;
  /** 例：已闯到 第 3 单元 · 第 2 句 ／ 还没开始 · 共 16 单元 96 句 */
  where: string;
  /** 例：已通过 2 / 16 单元 · 已练 20 / 96 句 */
  detail?: string;
  /** 这一类型在本书用不了（句子没有中文） */
  unavailable?: boolean;
}

interface Props {
  value: SessionMode | null;
  onChange: (m: SessionMode) => void;
  onConfirm: () => void;
  confirmLabel?: string;
  /** 每个模式旁边的进度说明，例如「已通过 2/144 课 · 已练 16/1697 句」（一句话版，单元页弹窗用） */
  stats?: (m: SessionMode) => string;
  /** v1.8.1：书级进度（进度条 + 百分比 + 闯到第几单元第几句）；传了它就不再显示 stats */
  progress?: (m: SessionMode) => ModeProgressInfo | null;
  hint?: string;
}

/** 卡片里的一块进度：进度条 + 百分比 + 「已闯到 第 N 单元 · 第 M 句」 */
function ModeProg({ info, mode }: { info: ModeProgressInfo; mode: SessionMode }) {
  if (info.unavailable) {
    return <span className="mc-stat mc-stat-off" data-testid={`mode-progress-${mode}`}>{info.where}</span>;
  }
  const w = Math.max(0, Math.min(100, Math.round(info.pct)));
  return (
    <span className={`mc-prog ${info.started ? 'has' : ''}`} data-testid={`mode-progress-${mode}`}>
      <span className="mc-prog-row">
        <span className="mc-prog-track" aria-hidden="true"><span className="mc-prog-fill" style={{ width: `${w}%` }} /></span>
        <b className="mc-prog-pct">{w}%</b>
      </span>
      <span className="mc-prog-where">{info.where}</span>
      {info.detail && <span className="mc-prog-detail">{info.detail}</span>}
    </span>
  );
}

/**
 * 闯关类型选择器（v1.6.0，v1.8.1 加书级进度）。
 * 四种主类型：听写（分选英文 / 选中文）、默写、看英文写中文、看中文写英文；下方还有听音写英文、综合闯关、混合挑战。
 */
export default function ModeChooser({ value, onChange, onConfirm, confirmLabel = '确定 · 下一步选单元', stats, progress, hint }: Props) {
  const activeCard = value === 'listen-en' || value === 'listen-zh' ? 'listen' : CORE_MODE_CARDS.find((c) => c.id === value)?.id;

  return (
    <div className="mode-chooser">
      <div className="mode-grid">
        {CORE_MODE_CARDS.map((c) => {
          const active = activeCard === c.id;
          const subMode: SessionMode = value === 'listen-zh' ? 'listen-zh' : 'listen-en';
          const shownMode = c.subs ? subMode : (c.id as SessionMode);
          const info = !c.subs && progress ? progress(shownMode) : null;
          return (
            <div key={c.id} className={`mode-card card ${active ? 'on' : ''}`}>
              <button
                type="button"
                className="mode-card-main"
                onClick={() => {
                  if (c.subs) onChange(value === 'listen-zh' || value === 'listen-en' ? value : 'listen-en');
                  else onChange(c.id as SessionMode);
                }}
                aria-pressed={active}
              >
                <span className="mc-ico"><Icon name={c.icon} size={24} /></span>
                <span className="mc-body">
                  <b className="mc-title">{c.label}</b>
                  <span className="mc-desc">{c.desc}</span>
                  {info ? <ModeProg info={info} mode={shownMode} /> : (!progress && stats ? <span className="mc-stat">{stats(shownMode)}</span> : null)}
                </span>
                <span className={`mc-check ${active ? 'on' : ''}`}>{active && <Icon name="check" size={16} />}</span>
              </button>
              {c.subs && (
                <div className="mode-subs">
                  {c.subs.map((s) => {
                    const sp = progress ? progress(s) : null;
                    return (
                      <button
                        key={s}
                        type="button"
                        className={`mode-sub ${value === s ? 'on' : ''}`}
                        onClick={() => onChange(s)}
                        aria-pressed={value === s}
                      >
                        <span className="mode-sub-t">{s === 'listen-en' ? '选英文原句' : '选中文意思'}</span>
                        <small>{MODE_META[s].desc}</small>
                        {sp && !sp.unavailable && (
                          <span className="mode-sub-prog" data-testid={`mode-progress-${s}`}>
                            <span className="mode-sub-bar" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, sp.pct))}%` }} /></span>
                            <b>{sp.pct}%</b>
                            <em>{sp.started ? sp.where.replace('已闯到 ', '') : '还没开始'}</em>
                          </span>
                        )}
                        {sp && sp.unavailable && <span className="mode-sub-prog"><em>本书无中文，用不了</em></span>}
                        {!progress && stats && <span className="mc-stat">{stats(s)}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mode-extra">
        <div className="mode-extra-title">更多玩法（可选）</div>
        <div className="mode-extra-row">
          {EXTRA_MODES.map((m) => {
            const active = value === m;
            const info = progress ? progress(m) : null;
            return (
              <button
                key={m}
                type="button"
                className={`mode-extra-card card ${active ? 'on' : ''}`}
                onClick={() => onChange(m)}
                aria-pressed={active}
              >
                <span className="mc-ico"><Icon name={MODE_META[m].icon} size={20} /></span>
                <span className="mc-body">
                  <b className="mc-title">{MODE_META[m].label}</b>
                  <span className="mc-desc">{MODE_META[m].desc}</span>
                  {info ? <ModeProg info={info} mode={m} /> : (stats ? <span className="mc-stat">{stats(m)}</span> : null)}
                </span>
                {active && <span className="mc-check on"><Icon name="check" size={15} /></span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mode-confirm">
        <span className="mode-confirm-hint">
          {hint || (value ? `已选：${MODE_META[value]?.label || value} · 点确定后去选单元开始` : '先选一种闯关类型，再点确定')}
        </span>
        <button type="button" className="btn primary xl" disabled={!value} onClick={onConfirm}>
          {confirmLabel} <Icon name="right" size={19} />
        </button>
      </div>
    </div>
  );
}
