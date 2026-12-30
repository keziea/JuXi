import { ROLE_META, ROLE_ORDER, Sentence } from '../types';
import { Icon, RankBadge } from './ui';

export default function AnalysisCard({ sentence, rank }: { sentence: Sentence; rank?: string }) {
  const rolesPresent = ROLE_ORDER.filter((r) => sentence.chunks.some((c) => c.r === r));
  return (
    <section className="analysis card">
      <div className="analysis-head">
        <h3>
          <Icon name="magic" size={18} />
          逐块拆解
        </h3>
        {rank && (
          <span className="rank-wrap">
            本句评级 <RankBadge rank={rank} />
          </span>
        )}
      </div>

      <div className="legend">
        {rolesPresent.map((r) => (
          <span key={r} className={`legend-chip r-${r}`}>
            <i />
            {ROLE_META[r].zh}
          </span>
        ))}
      </div>

      <ol className="chunks-list">
        {sentence.chunks.map((c, i) => (
          <li key={i} className={`chunk-item r-${c.r}`} style={{ animationDelay: `${i * 55}ms` }}>
            <span className="ci-role">{ROLE_META[c.r].zh}</span>
            <span className="ci-text">{c.t}</span>
            <span className="ci-gloss">{c.g}</span>
          </li>
        ))}
      </ol>

      <div className="tip-box">
        <Icon name="spark" size={18} />
        <div>
          <b>这一句的语法点</b>
          <p>{sentence.tip}</p>
        </div>
      </div>
    </section>
  );
}