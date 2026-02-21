import { Download, Github, Code2, Zap, Shield, Terminal as TerminalIcon, Monitor, CheckCircle, ExternalLink } from 'lucide-react'
import './App.css'

// GitHub repository — update this to your actual repo
const GITHUB_REPO = 'your-org/codepilot-ai-studio'
const GITHUB_RELEASES_PAGE = `https://github.com/${GITHUB_REPO}/releases`
const DOWNLOAD_EXE_URL = `https://github.com/${GITHUB_REPO}/releases/latest/download/CodePilot%20AI%20Studio%20Setup%201.0.0.exe`
const APP_VERSION = '1.0.0'
const APP_SIZE = '~170 MB'

export default function App() {
  return (
    <div className="landing">
      {/* Hero */}
      <div className="hero">
        <div className="container">
          <div className="hero-icon">
            <Code2 size={64} />
          </div>
          <h1>CodePilot AI Studio</h1>
          <p className="tagline">Windsurf Alternative — Locally Installable AI Coding Assistant</p>
          <p className="description">
            Full file system access • Offline AI with Ollama • VS Code-style interface
          </p>
          <div className="cta-buttons">
            <a href={DOWNLOAD_EXE_URL} className="btn-primary btn-download-hero">
              <Download size={20} />
              Download for Windows
            </a>
            <a href="#features" className="btn-secondary">
              Learn More
            </a>
          </div>
          <p className="hero-meta">Version {APP_VERSION} · Windows 10/11 · {APP_SIZE}</p>
        </div>
      </div>

      {/* Features */}
      <div id="features" className="features">
        <div className="container">
          <h2 className="section-title">Everything You Need to Code with AI</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon"><Code2 size={32} /></div>
              <h3>Real File System Access</h3>
              <p>Open actual projects on your machine. Read, write, delete, and refactor real files with AI assistance.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Zap size={32} /></div>
              <h3>Local AI (Ollama)</h3>
              <p>Run models offline with Ollama. No cloud required. Your code stays on your machine.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><Shield size={32} /></div>
              <h3>Deterministic Behavior</h3>
              <p>No hallucinated files. Explicit permissions for writes. Safe command execution with user approval.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><TerminalIcon size={32} /></div>
              <h3>Integrated Terminal</h3>
              <p>Built-in terminal with full shell access. Run commands, start servers, and debug directly in the app.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="tech-stack">
        <div className="container">
          <h2>Built With Modern Tech</h2>
          <div className="tech-grid">
            <div className="tech-item">Electron</div>
            <div className="tech-item">React</div>
            <div className="tech-item">TypeScript</div>
            <div className="tech-item">Monaco Editor</div>
            <div className="tech-item">Ollama</div>
            <div className="tech-item">Node.js</div>
          </div>
        </div>
      </div>

      {/* Download Section */}
      <div id="download" className="download-section">
        <div className="container">
          <h2>Download &amp; Install</h2>
          <p>Get the fully compiled Windows desktop application — no setup, just install and run.</p>

          <div className="download-card">
            <div className="download-card-icon">
              <Monitor size={48} />
            </div>
            <div className="download-card-info">
              <h3>CodePilot AI Studio</h3>
              <p className="download-card-sub">Windows 10 / 11 — x64 Installer</p>
              <ul className="download-checklist">
                <li><CheckCircle size={16} /> Fully compiled Windows installer (.exe)</li>
                <li><CheckCircle size={16} /> Offline AI via Ollama — no cloud needed</li>
                <li><CheckCircle size={16} /> VS Code-style editor (Monaco)</li>
                <li><CheckCircle size={16} /> Real file system access</li>
                <li><CheckCircle size={16} /> Integrated terminal</li>
              </ul>
            </div>
            <div className="download-card-action">
              <a
                href={DOWNLOAD_EXE_URL}
                className="btn-primary btn-download-large"
              >
                <Download size={24} />
                Download for Windows (.exe)
              </a>
              <p className="download-meta">v{APP_VERSION} · {APP_SIZE}</p>
              <a href={GITHUB_RELEASES_PAGE} className="releases-link" target="_blank" rel="noopener noreferrer">
                All releases <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Architecture */}
      <div className="architecture-section">
        <div className="container">
          <h2>Architecture</h2>
          <div className="architecture-diagram">
            <div className="arch-box main-process">
              <h4>Electron Main Process</h4>
              <p>File System • IPC Handler • Security</p>
            </div>
            <div className="arch-arrow">↕</div>
            <div className="arch-box renderer-process">
              <h4>Renderer Process (React)</h4>
              <div className="arch-components">
                <div>File Tree</div>
                <div>Monaco Editor</div>
                <div>Terminal</div>
                <div>AI Chat</div>
              </div>
            </div>
            <div className="arch-arrow">→</div>
            <div className="arch-box ai-provider">
              <h4>AI Provider</h4>
              <p>Ollama (Local) or Cloud APIs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="footer">
        <div className="container">
          <p>CodePilot AI Studio — Locally installable AI coding assistant</p>
          <div className="footer-links">
            <a href={DOWNLOAD_EXE_URL}>
              <Download size={18} />
              Download for Windows
            </a>
            <a href={GITHUB_RELEASES_PAGE} target="_blank" rel="noopener noreferrer">
              <Github size={18} />
              GitHub Releases
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
