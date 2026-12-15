export default function AboutPanel() {
  return (
    <section className="panel-inner panel-about" aria-label="About This Page">
      <div className="about-grid">
        <div className="about-col-top about-copy">
          <p>
            Here you have space to explore what this page is actually about — a
            quiet archive of fiction, fragments, and long-form worlds built one
            chapter at a time.
          </p>
          <p>
            Follow what we are writing and creating here, from brief nocturnal
            vignettes to broader series still taking shape.
          </p>
          <p>
            Selected short stories are also accompanied by spoken audio
            versions, meant to be listened to slowly.
          </p>
        </div>

        <div className="about-center-lockup">
          <span className="about-kicker">ABOUT THIS</span>
          <h2 className="about-page-word">PAGE</h2>
        </div>

        <div className="about-col-bottom about-copy">
          <p>
            Every section on this site opens like a page turned sideways —
            moving from quick dispatches and short fiction toward full novels
            and worldbuilding notes.
          </p>
          <p>
            Whether you prefer reading in silence or listening to the audio
            editions of the short stories, each piece shares the same horizon.
          </p>
          <p>
            More chapters, recordings, and lore entries arrive as they are
            ready.
          </p>
        </div>
      </div>
    </section>
  );
}
