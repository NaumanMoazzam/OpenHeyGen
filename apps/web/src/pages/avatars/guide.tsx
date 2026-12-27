export function Guide() {
  return <div className="ppl-guide">
    <section><h2>From photo to presenter</h2><ol><li>Add one photo and confirm who is in it.</li><li>Write a script in the studio and pick a voice.</li><li>Your voice source reads the script. Your animation source moves the face to match it.</li></ol>
      <p>Without an animation source the video still works, but the photo stays still while the voice plays. You can change this in <a href="#/settings?stage=talking-photo">AI sources</a>.</p></section>
    <section><h2>Photos that work well</h2><ul><li>One person, looking at the camera.</li><li>Head and shoulders in view, with some space above the hair.</li><li>Mouth closed or nearly closed.</li><li>Even light, with no hands, hair or microphone over the mouth.</li><li>Sharp, and at least 512 pixels on each side.</li></ul></section>
    <section><h2>Permission comes first</h2><p>Only animate yourself, someone who agreed, or a person who does not exist. Every avatar needs this confirmation before it can speak, including avatars from imported projects.</p></section>
  </div>;
}
