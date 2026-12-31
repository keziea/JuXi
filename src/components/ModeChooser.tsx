import { SessionMode } from '../types';
import { CORE_MODE_CARDS, EXTRA_MODES, MODE_META } from '../lib/modes';
import { Icon } from './ui';

interface Props {
  value: SessionMode | null;
  onChange: (m: SessionMode) => void;
  onConfirm: () => void;
  confirmLabel?: string;
  /** 每个模式旁边的进度说明，例如「已通过 2/144 课 · 已练 16/1697 句」 */
  stats?: (m: SessionMode) => string;
  hint?: string;
}

/**
 * 闯关类型选择器（v1.6.0）：先选怎么闯，再点「确定」。
 * 四种主类型：听写（分选英文 / 选中文）、默写、看英文写中文、看中文写英文；下方还有听音写英文、综合闯关、混合挑战。
 */
export default function ModeChooser({ value, onChange, onConfirm, confirmLabel = '确定 · 下一步选单元', stats, hint }: Props) {
  const activeCard = value === 'listen-en' || value === 'listen-zh' ? 'listen' : CORE_MODE_CARDS.find((c) => c.id === value)?.id;

  return (
    <div className="mode-chooser">
      <div className="mode-grid">
        {CORE_MODE_CARDS.map((c) => {
          const active = activeCard === c.id;
          const subMode: SessionMode = value === 'listen-zh' ? 'listen-zh' : 'listen-en';
          const shownMode = c.subs ? subMode : (c.id as SessionMode);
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
                  {stats && <span className="mc-stat">{stats(shownMode)}</span>}
                </span>
                <span className={`mc-check ${active ? 'on' : ''}`}>{active && <Icon name="check" size={16} />}</span>
              </button>
              {c.subs && (
                <div className="mode-subs" onClick={(e) => e.stopPropagation()}>
                  {c.subs.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`mode-sub ${value === s ? 'on' : ''}`}
                      onClick={() => onChange(s)}
                      aria-pressed={value === s}
                    >
                      {s === 'listen-en' ? '选英文原句' : '选中文意思'}
                      <small>{MODE_META[s].desc}</small>
                    </button>
                  ))}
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
                  {stats && <span className="mc-stat">{stats(m)}</span>}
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
