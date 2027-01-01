import { forwardRef, TextareaHTMLAttributes } from 'react';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  /** 框空着时显示在正中间的提示语（单独一层、严格居中，不会像原生 placeholder 那样被左内边距推到右边） */
  hint?: string;
};

/**
 * v2.6.0 打字输入框
 * ------------------------------------------------------------
 * 1) 已敲的字从输入框正中间起笔，原地不动、只往右延伸（textarea 本身 padding-left: 50%）；
 * 2) 空框时那句提示语单独放一层，水平垂直都居中，和「题面居中」一条中轴线；
 * 3) 一敲下第一个字符提示层就消失，不打字时框里没有任何东西在动。
 */
export const TypeArea = forwardRef<HTMLTextAreaElement, Props>(function TypeArea(
  { hint, className, value, ...rest },
  ref
) {
  const empty = !String(value ?? '');
  return (
    <div className="ta-wrap">
      <textarea
        ref={ref}
        {...rest}
        value={value}
        aria-label={hint || rest['aria-label']}
        className={`type-area${className ? ' ' + className : ''}`}
      />
      {empty && hint ? <span className="ta-hint">{hint}</span> : null}
    </div>
  );
});

export default TypeArea;
