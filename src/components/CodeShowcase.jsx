import React, { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'

const serverCode = `const { Qore } = require('qore-quic');

const app = new Qore();

// Define routes (just like Express!)
app.route('/echo', (req, res) => {
  console.log('Body:', req.body.toString());
  res.json({ echo: req.body.toString() });
});

app.route('/hello', (req, res) => {
  const data = req.json();           // Parse JSON body
  res.json({ message: \`Hello, \${data?.name || 'World'}!\` });
});

app.route('/users', (req, res) => {
  res.json({
    users: [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' },
    ],
  });
});

// Lifecycle events
app.onConnection(({ peer }) => console.log(\`Connected: \${peer}\`));
app.onClosed(({ peer }) => console.log(\`Disconnected: \${peer}\`));

// Start listening (certs auto-generated for dev!)
app.listen(4433, () => {
  console.log('🚀 Qore-QUIC server running on port 4433');
});`

const clientCode = `const { QoreClient } = require('qore-quic');

async function main() {
  const client = new QoreClient();

  await client.connect('127.0.0.1', 4433);
  console.log('Connected!');

  // Send requests to routes (returns a Promise!)
  const echo = await client.send('/echo', { message: 'Hi!' });
  console.log('Echo:', echo);
  // → { echo: '{"message":"Hi!"}' }

  const hello = await client.send('/hello', { name: 'Qore-QUIC' });
  console.log('Hello:', hello);
  // → { message: 'Hello, Qore-QUIC!' }

  const users = await client.send('/users');
  console.log('Users:', users);
  // → { users: [{ id: 1, name: 'Alice' }, ...] }

  client.close();
}

main().catch(console.error);`

export default function CodeShowcase() {
  const [tab, setTab] = useState('server')

  return (
    <section className="py-32 bg-surface-container-lowest overflow-hidden">
      <div className="max-w-7xl mx-auto px-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 items-center">
          <div className="lg:col-span-2">
            <h2 className="font-headline text-5xl font-bold mb-8">DEVELOPER <br /><span className="text-primary italic">EXPERIENCE</span></h2>
            <p className="text-on-surface-variant text-lg mb-10 leading-relaxed">
              Writing high-performance code shouldn't be a chore. Qore brings the power of Rust to your existing Node.js workflow without the complexity.
            </p>
            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <span className="material-symbols-outlined text-primary mt-1">check_circle</span>
                <span className="text-on-surface font-medium">Automatic memory management across the bridge.</span>
              </li>
              <li className="flex items-start gap-4">
                <span className="material-symbols-outlined text-primary mt-1">check_circle</span>
                <span className="text-on-surface font-medium">Full TypeScript support with generated bindings.</span>
              </li>
              <li className="flex items-start gap-4">
                <span className="material-symbols-outlined text-primary mt-1">check_circle</span>
                <span className="text-on-surface font-medium">Integrated debugger for protocol-level analysis.</span>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-3 space-y-6">
            <div className="flex gap-4">
              <button onClick={() => setTab('server')} className={`px-6 py-2 rounded-t-xl font-mono text-sm border-t border-x ${tab === 'server' ? 'bg-surface-container text-primary border-primary/20' : 'text-on-surface-variant'}`}>
                server.js
              </button>
              <button onClick={() => setTab('client')} className={`px-6 py-2 font-mono text-sm ${tab === 'client' ? 'bg-surface-container text-primary rounded-t-xl border-t border-x border-primary/20' : 'text-on-surface-variant'}`}>
                client.js
              </button>
            </div>
            <div className="bg-surface-container rounded-xl rounded-tl-none p-1 shadow-2xl relative">
              <div className="absolute top-6 right-6 z-20">
                <button className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-primary-dim transition-colors group">
                  <span className="material-symbols-outlined text-xl">content_copy</span>
                </button>
              </div>
              <div className="bg-surface-container-lowest rounded-lg p-8 font-mono text-sm leading-relaxed overflow-x-auto">
                <SyntaxHighlighter language="javascript" style={vscDarkPlus} customStyle={{ background: 'transparent', padding: 0, margin: 0, fontFamily: 'inherit', fontSize: 'inherit' }} showLineNumbers>
                  {tab === 'server' ? serverCode : clientCode}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
