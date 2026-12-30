/* embed.js - puts the lab in any page:
     <script src="https://your-domain.com/mentric-automation-lab/embed.js" defer></script>
     <mentric-automation-lab experiment="motor-control"></mentric-automation-lab>
   Attributes: experiment (optional), height (fixed height in px; leave out to follow the content), src (optional). */
(function () {
  const here = document.currentScript && document.currentScript.src;
  if (customElements.get('mentric-automation-lab')) return;
  customElements.define('mentric-automation-lab', class extends HTMLElement {
    connectedCallback() {
      if (this.f) return;
      const u = new URL(this.getAttribute('src') || './', here || location.href); if (this.getAttribute('experiment')) u.hash = this.getAttribute('experiment');
      const f = this.f = document.createElement('iframe'), fixed = parseInt(this.getAttribute('height'), 10);
      f.src = u.href; f.title = 'Mentric Industrial Automation Lab'; f.allow = 'fullscreen'; f.style.cssText = 'display:block;width:100%;border:0;height:' + (fixed || 850) + 'px'; this.style.display = 'block'; this.append(f);
      this.on = e => { if (e.source === f.contentWindow && e.data && e.data.type === 'mentric-automation-lab:height' && !fixed) f.style.height = Math.min(20000, Math.max(400, +e.data.height || 0)) + 'px'; };
      window.addEventListener('message', this.on);
    }
    disconnectedCallback() { window.removeEventListener('message', this.on); this.f.remove(); this.f = null; }
  });
})();
