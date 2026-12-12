/* JEDI Comport — turns [tabs] BBCode blocks into real tabs.
   Without this script, [tabs] still works as an accordion. */
(function () {
	function enhance(box) {
		if (box.classList.contains('is-enhanced')) return;
		var slides = Array.prototype.filter.call(box.children, function (el) {
			return el.classList && el.classList.contains('jbb-slide');
		});
		if (!slides.length) return;

		var bar = document.createElement('div');
		bar.className = 'jbb-tabbar';
		bar.setAttribute('role', 'tablist');

		var buttons = slides.map(function (slide, i) {
			var summary = slide.querySelector('summary');
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'jbb-tab';
			btn.setAttribute('role', 'tab');
			btn.textContent = summary ? summary.textContent : 'Tab ' + (i + 1);
			btn.addEventListener('click', function () { show(i); });
			btn.addEventListener('keydown', function (e) {
				if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
					e.preventDefault();
					var next = (i + (e.key === 'ArrowRight' ? 1 : -1) + slides.length) % slides.length;
					show(next);
					buttons[next].focus();
				}
			});
			bar.appendChild(btn);
			return btn;
		});

		function show(n) {
			slides.forEach(function (slide, i) {
				slide.open = i === n;
				buttons[i].setAttribute('aria-selected', i === n ? 'true' : 'false');
				buttons[i].tabIndex = i === n ? 0 : -1;
			});
		}

		box.insertBefore(bar, box.firstChild);
		box.classList.add('is-enhanced');
		show(0);
	}

	function run() {
		Array.prototype.forEach.call(document.querySelectorAll('.jbb-tabs'), enhance);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', run);
	} else {
		run();
	}
})();
