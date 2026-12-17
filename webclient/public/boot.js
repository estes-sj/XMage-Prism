// Before React (a classic script, allowed by the page's CSP): a click skips the splash's reveal; a client file that
// fails, or a start that takes over 10 s, gets a plain status and Reload. React replaces the splash when it starts.
;(function () {
  var boot = document.querySelector('#root > .boot')
  if (!boot) return
  boot.addEventListener('click', function () { boot.classList.add('skip') })
  function stuck(why) {
    if (!boot.isConnected || boot.dataset.stuck) return
    boot.dataset.stuck = '1'
    boot.classList.add('skip')
    var p = document.createElement('p')
    p.textContent = why
    var r = document.createElement('button')
    r.textContent = 'Reload'
    r.onclick = function () { location.reload() }
    boot.append(p, r)
    r.focus()
  }
  addEventListener('error', function (e) { if (e.target && e.target.tagName === 'SCRIPT') stuck('XMage Prism could not load. Check your connection and reload.') }, true)
  setTimeout(function () { stuck('XMage Prism is taking longer than usual to start.') }, 10000)
})()
