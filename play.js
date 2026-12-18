(() => {
  const examples = {
    'Hello': `let name = "Adz"
let mut count = 0

for i in 1..=3:
    count += i

print(f"Hello from {name}! The sum is {count}")

let nums = [1, 2, 3, 4, 5]
let squares = nums.map(|x| x * x)
print(squares, squares.sum())
print(f"pi is about {math.pi:.3f}")
`,
    'Structs and enums': `struct Point:
    x: float
    y: float

impl Point:
    fn shift(mut self, dx: float, dy: float):
        self.x += dx
        self.y += dy

enum Shape:
    Circle(r)
    Rect(w, h)

impl Shape:
    fn area(self) -> float:
        return match self:
            Shape.Circle(r) => 3.14159 * r * r
            Shape.Rect(w, h) => w * h

let mut p = Point(1, 1)
p.shift(2, 3)
print(p)

for s in [Shape.Circle(2), Shape.Rect(3, 4)]:
    print(s, "has area", s.area())
`,
    'Errors': `fn parse_age(text: str) -> Result:
    let n = text.parse_int()?
    if n < 0:
        return Err("age cannot be negative")
    return Ok(n)

for t in ["42", "-3", "abc"]:
    match parse_age(t):
        Ok(n) => print(f"{n} is fine")
        Err(msg) => print("error: " + msg)
`,
    'Primes': `fn primes(limit: int) -> int:
    let mut prime = [true] * limit
    let mut count = 0
    for i in 2..limit:
        if prime[i]:
            count += 1
            let mut j = i * i
            while j < limit:
                prime[j] = false
                j += i
    return count

print(primes(200000), "primes below 200000")
`
  };
  const code = document.getElementById('code');
  const output = document.getElementById('output');
  const status = document.getElementById('status');
  const run = document.getElementById('run');
  const stop = document.getElementById('stop');
  const pick = document.getElementById('example');
  let worker = null;

  for (const name of Object.keys(examples)) pick.add(new Option(name, name));
  const saved = () => { try { return localStorage.getItem('adz-code'); } catch { return null; } };
  code.value = saved() || examples.Hello;

  const write = (kind, text) => {
    const line = document.createElement('span');
    line.className = kind;
    line.textContent = text + '\n';
    output.append(line);
  };
  const finish = message => {
    if (worker) worker.terminate();
    worker = null;
    run.disabled = false;
    stop.disabled = true;
    status.textContent = message;
  };
  const start = () => {
    if (worker) return;
    output.textContent = '';
    run.disabled = true;
    stop.disabled = false;
    status.textContent = 'Running…';
    worker = new Worker('worker.js');
    worker.onmessage = ({ data }) => {
      if (data.kind === 'done') finish(data.ok ? `Finished in ${data.ms} ms` : 'Stopped with an error');
      else write(data.kind, data.text);
    };
    worker.onerror = () => {
      write('error', 'The Adz runtime could not load. Check your connection and reload the page.');
      finish('Could not run');
    };
    worker.postMessage(code.value);
  };

  run.onclick = start;
  stop.onclick = () => finish('Stopped');
  pick.onchange = () => { code.value = examples[pick.value]; code.dispatchEvent(new Event('input')); };
  code.addEventListener('input', () => { try { localStorage.setItem('adz-code', code.value); } catch {} });
  code.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); start(); }
    // Tab indents; Esc first, then Tab, leaves the editor.
    else if (e.key === 'Escape') code.dataset.leave = '1';
    else if (e.key === 'Tab' && !e.shiftKey && !code.dataset.leave) {
      e.preventDefault();
      code.setRangeText('    ', code.selectionStart, code.selectionEnd, 'end');
    }
  });
  code.addEventListener('blur', () => delete code.dataset.leave);
})();
