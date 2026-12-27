import { UserRound } from 'lucide-react';
import { stageIcons } from '../../icons.ts';
import { starters } from '../avatars/starters.ts';

/** A visual link between the three video inputs and the finished presenter. */
export function SourcePreview() {
  return <div className="source-preview" aria-hidden="true">
    <svg viewBox="0 0 288 225" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M53 48H72Q87 48 87 63V96Q87 112.5 104 112.5H141M53 112.5H104M53 177H72Q87 177 87 162V129Q87 112.5 104 112.5" />
      <circle cx="87" cy="112.5" r="4" fill="currentColor" />
    </svg>
    <div className="source-inputs">
      <i><stageIcons.script size={21} /></i>
      <i><stageIcons.voice size={21} /></i>
      <i><UserRound size={21} /></i>
    </div>
    <div className="source-output">
      <img src={starters[1].photo} alt="" />
      <div className="source-track">
        <svg viewBox="0 0 114 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.25">
          <path d="M4 5 15 12 4 19Z" fill="currentColor" />
          <path d="M28 9v6m5-9v12m5-15v18m5-13v8m5-7v6m5-10v14m5-16v18m5-14v10m5-7v4m5-8v12m5-10v8m5-13v18m5-16v14m5-10v6m5-8v10m5-8v6m5-4v2" />
        </svg>
      </div>
    </div>
  </div>;
}
