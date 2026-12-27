import { CloudUpload, WandSparkles } from 'lucide-react';
import { AppPage } from '../modules/frame.tsx';
import { StubBanner, StubButton } from '../stubs/ui.tsx';
import './slides/slides.css';

export default function Slides() {
  return <AppPage title="PPT/PDF to video">
    <StubButton stub="slides-file" className="sl-way"><i><CloudUpload size={42} strokeWidth={1.6} aria-hidden="true" /></i><span><b>Upload slides</b><small>Bring a PowerPoint or PDF file. Each slide becomes a scene.</small></span></StubButton>
    <StubButton stub="slides-write" className="sl-way sl-new"><i><WandSparkles size={42} strokeWidth={1.6} aria-hidden="true" /></i><span><b>Write new slides</b><small>Start from an idea or a document and get slides that become a video.</small></span></StubButton>
    <StubBanner stub="slides-file" />
  </AppPage>;
}
