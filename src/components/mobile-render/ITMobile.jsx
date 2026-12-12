import React, { useState, useEffect } from 'react';
import { itProjects } from '../../data/projects';
import SocialBar from '../shared/SocialBar.jsx';
import PersonaToggle from '../shared/PersonaToggle.jsx';
import CursorTrail from '../shared/CursorTrail.jsx';
import '../../styles/it-mobile.css';
import emailjs from '@emailjs/browser';
import ThemeFab from '../shared/ThemeFab.jsx';

import professionalFirstName from '../../assets/shared/fiona-tag.png';
import professionalLastName  from '../../assets/shared/Reyes-tag.png';
import reactIcon   from '../../assets/shared/react.png';
import pythonIcon  from '../../assets/shared/python.png';
import jsIcon      from '../../assets/shared/javascript.png';
import sysArchIcon from '../../assets/shared/document.png';
import codingIcon  from '../../assets/shared/laptop.png';
import illustIcon  from '../../assets/shared/draw.png';
import sysDocIcon  from '../../assets/shared/document.png';
import mmIcon      from '../../assets/shared/floppy.png';
import gameIcon    from '../../assets/shared/game.png';
import linkedinIcon from '../../assets/shared/linkedin-icon.png';
import gmailIcon    from '../../assets/shared/gmail-icon.png';
import IDPictureDesignedMob from '../../assets/shared/website-img.png';
import IDPictureDesignedMobDark from '../../assets/shared/website-img-darkmode.png';


import CPUSchedulerApp        from '../shared/CPU_Scheduling/CPUScheduler.jsx';
import TtrpgBookReader        from '../TTRPG/TtrpgBookReader.jsx';
import StevenUniverseApp      from '../shared/steven_universe/SU_winforms_native_react.jsx';
import TkinterInventoryApp    from '../shared/inventory_management/TkinterInventory.jsx';
import MockReportGeneratorApp from '../shared/Mock_Data_Generator/MockDataGenerator.jsx';
import WaveDocViewer          from '../shared/WaveDocViewer.jsx';
import DfdViewer              from '../shared/DfdViewer.jsx';
import MultimediaViewer, { Lightbox } from '../shared/MultimediaViewer.jsx';
import CardDeckViewer         from '../shared/GameDevCards/CardDeckViewer.jsx';
import ResumeViewer           from '../shared/ResumeViewer.jsx';
import CapstoneViewer         from '../shared/CapstoneViewer.jsx';
import OjtExperience          from '../shared/OJTExperience.jsx';
import '../../styles/ojt-experience-mobile.css';

const EMAILJS_CONFIG = {
  serviceId:  'service_ayl3utp',
  templateId: 'template_lm65jib',
  publicKey:  'i3eNdHriCFdmyPQbS',
};
emailjs.init(EMAILJS_CONFIG.publicKey);

const TECH_SKILLS = [
  { id: 'react',   label: 'React',      icon: reactIcon   },
  { id: 'python',  label: 'Python',     icon: pythonIcon  },
  { id: 'js',      label: 'JavaScript', icon: jsIcon      },
  { id: 'sysarch', label: 'UML',        icon: sysArchIcon },
];

const FOLDER_CATEGORIES = [
  { id: 'coding', label: 'Coding Projects',       short: 'Code',  icon: codingIcon, dataKey: 'Coding Projects'         },
  { id: 'sysdoc', label: 'System Documentations', short: 'Docs',  icon: sysDocIcon, dataKey: 'System Documentation'    },
  { id: 'mm',     label: 'Multimedia',             short: 'Media', icon: mmIcon,     dataKey: 'Multimedia Works'         },
  { id: 'game',   label: 'GameDev Assets',        short: 'Game',  icon: gameIcon,   dataKey: 'Game Development Assets' },
  { id: 'ojt',    label: 'OJT Experience',        short: 'OJT',   icon: sysDocIcon, dataKey: 'OJT Experience' },
];

// Cards shown per section before "view all"
const SECTION_PREVIEW_LIMIT = 4;

const sectionDomId = id => `itm-section-${id}`;

// Same bio as the desktop version.
const BIO =
  'A Bachelor of Science in Information Technology student at Pamantasan ng Lungsod ng Valenzuela who has completed her on-the-job training. ' +
  'Works across React, Python, and JavaScript, and backs her code with system documentation such as UML and data flow diagrams. ' +
  'Alongside development, she produces multimedia and game development assets, bringing a creative, critical, and detail-oriented approach to technical work.';

const getProjectThumbnail = project =>
  project.previewImage ||
  project.image ||
  project.images?.[0] ||
  project.cardData?.[0]?.front ||
  null;

const getProjectFallback = project => {
  if (project.fileUrl) return 'TXT';
  if (project.category === 'Coding Projects') return '</>';
  return 'DOC';
};

const resolveViewer = (project, onMobileLightboxOpen) => {
  if (!project.isCustomViewer) return null;
  switch (project.customComponent) {
    case 'CPUSchedulerApp':        return <CPUSchedulerApp />;
    case 'MockReportGeneratorApp': return <MockReportGeneratorApp />;
    case 'StevenUniverseApp':      return <StevenUniverseApp />;
    case 'TkinterInventoryApp':    return <TkinterInventoryApp />;
    case 'WaveDocViewerApp':       return <WaveDocViewer />;
    case 'DfdImageViewerApp':      return <DfdViewer />;
    case 'MultimediaViewerApp':
      return (
        <MultimediaViewer
          project={project}
          onMobileLightboxOpen={onMobileLightboxOpen}
        />
      );
    case 'CardDeckViewerApp':      return <CardDeckViewer project={project} />;
    case 'CapstoneViewerApp':      return <CapstoneViewer />;
    default:                       return <TtrpgBookReader />;
  }
};

const ITMobile = ({ togglePersona, isLightMode, toggleLightMode }) => {

  const [activeProject, setActiveProject] = useState(null);
  const [activeSection, setActiveSection] = useState(FOLDER_CATEGORIES[0].id);
  const [expanded,      setExpanded]      = useState({});
  const [showMoreInfo,  setShowMoreInfo]  = useState(false);
  const [isResumeOpen,  setIsResumeOpen]  = useState(false);

  const [isEmailOpen,   setIsEmailOpen]   = useState(false);
  const [emailSubject,  setEmailSubject]  = useState('');
  const [emailMessage,  setEmailMessage]  = useState('');
  const [cloudLink,     setCloudLink]     = useState('');

  const [mobileLightbox, setMobileLightbox] = useState(null);

  // Deep links: ?folder=coding            -> scroll to that section
  //             ?folder=coding&file=<id>  -> open that project
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const folderParam = params.get('folder');
    const fileParam = params.get('file');

    if (!folderParam) return;
    const foundFolder = FOLDER_CATEGORIES.find(f => f.id === folderParam);
    if (!foundFolder) return;

    if (fileParam) {
      const foundProject = itProjects.find(p => p.id === fileParam);
      if (foundProject && foundProject.category === foundFolder.dataKey) {
        setActiveProject(foundProject);
        return;
      }
    }

    setActiveSection(foundFolder.id);
    requestAnimationFrame(() => {
      document.getElementById(sectionDomId(foundFolder.id))?.scrollIntoView({ block: 'start' });
    });
  }, []);

  // The two viewers below replace the whole page, so the observer
  // has to be rebuilt when we come back to the main layout.
  const isFullscreenViewer =
    activeProject?.customComponent === 'TTRPGArchiveViewer' ||
    activeProject?.customComponent === 'CapstoneViewerApp';

  // Highlight the nav item for the section currently in view
  useEffect(() => {
    if (isFullscreenViewer || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActiveSection(entry.target.dataset.sectionId);
        });
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );

    FOLDER_CATEGORIES.forEach(f => {
      const el = document.getElementById(sectionDomId(f.id));
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isFullscreenViewer]);

  const handleSendEmail = (e) => {
    e.preventDefault();
    emailjs
      .send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        { subject: emailSubject, message: emailMessage, cloudLink: cloudLink || 'None provided' },
        EMAILJS_CONFIG.publicKey,
      )
      .then(() => {
        alert('✉ SYSTEM: Transmission successfully routed.');
        setEmailSubject('');
        setEmailMessage('');
        setCloudLink('');
        setIsEmailOpen(false);
      })
      .catch(() => alert('ERROR: Terminal link delivery failed. Verify dashboard API credentials.'));
  };

  const getProjectsFor = folder => itProjects.filter(p => p.category === folder.dataKey);

  const handleBackToExplorer = () => {
    setActiveProject(null);
  };

  const scrollToSection = id => {
    setActiveSection(id);
    document.getElementById(sectionDomId(id))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleExpanded = id => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  if (activeProject?.customComponent === 'TTRPGArchiveViewer') {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#0a0a0c',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 10px',
          background: '#1a1a1a',
          borderBottom: '1px solid #2e2e2e',
          flexShrink: 0,
          zIndex: 100000,
        }}>
          <button
            type="button"
            onClick={handleBackToExplorer}
            style={{
              background: 'transparent',
              border: '1px solid #4e4e4e',
              color: '#c0c0c0',
              fontFamily: 'monospace',
              fontSize: '0.65rem',
              fontWeight: 'bold',
              letterSpacing: '0.05em',
              padding: '4px 10px',
              borderRadius: '3px',
              cursor: 'pointer',
            }}
          >
            ← BACK TO FILES
          </button>
          <span style={{
            fontFamily: 'monospace',
            fontSize: '0.6rem',
            color: '#555',
            letterSpacing: '0.08em',
          }}>
            🗁 TTRPG Special Project
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <TtrpgBookReader />
        </div>
      </div>
    );
  }

  if (activeProject?.customComponent === 'CapstoneViewerApp') {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#0a0a0a',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 10px',
          background: '#0f0f0f',
          borderBottom: '1px solid #2a2a2a',
          flexShrink: 0,
          zIndex: 100000,
        }}>
          <button
            type="button"
            onClick={handleBackToExplorer}
            style={{
              background: 'transparent',
              border: '1px solid #3d3d3d',
              color: '#d4d4d4',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: '0.65rem',
              letterSpacing: '0.08em',
              padding: '4px 10px',
              cursor: 'pointer',
            }}
          >
            ← BACK TO FILES
          </button>
          <span style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.6rem',
            color: '#555',
            letterSpacing: '0.08em',
          }}>
            🗁 {activeProject.title}
          </span>
        </div>

        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
          <CapstoneViewer />
        </div>
      </div>
    );
  }

  return (
    <div className={`itm-container${isLightMode ? ' it-light-mode' : ''}`}>
      <CursorTrail />

      <header className="itm-header">
        <div className="itm-name-block">
          <img src={professionalFirstName} alt="Fiona" className="itm-name-img" draggable="false" />
          <PersonaToggle
            currentPersona="it"
            togglePersona={togglePersona}
            isInline={true}
            isLightMode={isLightMode}
          />
          <img src={professionalLastName}  alt="Reyes" className="itm-name-img" draggable="false" />
        </div>

        <img
          src={isLightMode ? IDPictureDesignedMob : IDPictureDesignedMobDark}
          alt="Professional portrait"
          className="mob-img-professional"
          draggable="false"
        />


        <ThemeFab isLight={isLightMode} onToggle={toggleLightMode} />

        <p className={`itm-info-tagline${showMoreInfo ? '' : ' itm-info-tagline--clamped'}`}>
          {BIO}
        </p>

        <button
          className="itm-show-more-btn"
          type="button"
          aria-expanded={showMoreInfo}
          onClick={() => setShowMoreInfo(v => !v)}
        >
          {showMoreInfo ? '∧ show less' : 'v show more information'}
        </button>

        <div className="itm-skills-block">
          <h3 className="itm-skills-title">Skills</h3>
          <div className="itm-skills-row">
            {TECH_SKILLS.map(skill => (
              <div key={skill.id} className="itm-skill-item">
                <div className="itm-skill-circle">
                  <img src={skill.icon} alt="" className="itm-skill-img" />
                </div>
                <span className="itm-skill-label">{skill.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Always visible: recruiters open this on a phone */}
        <div className="itm-contact-row">
          <a
            href="https://www.linkedin.com/in/reyesfme7/"
            target="_blank"
            rel="noopener noreferrer"
            className="itm-contact-btn"
          >
            <img src={linkedinIcon} alt="" className="itm-contact-icon" />
            <span>LinkedIn</span>
          </a>
          <button
            type="button"
            className="itm-contact-btn"
            onClick={() => setIsEmailOpen(true)}
          >
            <img src={gmailIcon} alt="" className="itm-contact-icon" />
            <span>Gmail</span>
          </button>
          <button
            type="button"
            className="itm-contact-btn"
            onClick={() => setIsResumeOpen(true)}
          >
            <span className="itm-contact-icon itm-contact-icon--qr" aria-hidden="true" />
            <span>Resume</span>
          </button>
        </div>
      </header>

      <nav className="itm-section-nav" aria-label="Portfolio sections">
        {FOLDER_CATEGORIES.map(folder => (
          <button
            key={folder.id}
            type="button"
            className="itm-section-nav-btn"
            aria-current={activeSection === folder.id ? 'true' : undefined}
            onClick={() => scrollToSection(folder.id)}
          >
            {folder.short}
          </button>
        ))}
      </nav>

      <main className="itm-main">
        <h2 className="itm-section-heading">Professional / School Works</h2>

        {FOLDER_CATEGORIES.map(folder => {
          const projects  = getProjectsFor(folder);
          const isOjt     = folder.id === 'ojt';
          const isOpen    = !!expanded[folder.id];
          const visible   = isOpen ? projects : projects.slice(0, SECTION_PREVIEW_LIMIT);
          const hiddenNum = projects.length - SECTION_PREVIEW_LIMIT;

          return (
            <section
              key={folder.id}
              id={sectionDomId(folder.id)}
              data-section-id={folder.id}
              className="itm-section"
            >
              <div className="itm-section-head">
                <img src={folder.icon} alt="" className="itm-section-head-icon" />
                <h3 className="itm-section-title">{folder.label}</h3>
                <span className="itm-section-count">
                  {isOjt
                    ? 'Experience summary'
                    : `${projects.length} ${projects.length === 1 ? 'item' : 'items'}`}
                </span>
              </div>

              {isOjt ? (
                <div className="itm-ojt">
                  <OjtExperience />
                </div>
              ) : (
                <div className="itm-section-list">
                {projects.length > 0 ? (
                  visible.map(project => (
                    <button
                      key={project.id}
                      className="itm-explorer-file"
                      type="button"
                      onClick={() => setActiveProject(project)}
                    >
                      <div className="itm-project-thumbnail">
                        {getProjectThumbnail(project) ? (
                          <img
                            src={getProjectThumbnail(project)}
                            alt=""
                            loading="lazy"
                            draggable="false"
                          />
                        ) : (
                          <span className="itm-project-fallback">
                            <span className="itm-project-glyph">{getProjectFallback(project)}</span>
                          </span>
                        )}
                      </div>
                      <div className="itm-project-card-info">
                        <span className="itm-file-name">{project.title}</span>
                        {project.description && (
                          <span className="itm-project-desc">{project.description}</span>
                        )}
                        {project.techStack?.length > 0 && (
                          <span className="itm-project-tags">
                            {project.techStack.map(tech => (
                              <span key={tech} className="itm-project-tag">{tech}</span>
                            ))}
                          </span>
                        )}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="itm-empty-dir">
                    [ SYSTEM ALERT: Directory is currently unpopulated ]
                  </div>
                )}

                {hiddenNum > 0 && (
                  <button
                    type="button"
                    className="itm-view-all-btn"
                    aria-expanded={isOpen}
                    onClick={() => toggleExpanded(folder.id)}
                  >
                    {isOpen ? '∧ show fewer' : `v view all (${projects.length})`}
                  </button>
                )}
                </div>
              )}
            </section>
          );
        })}
      </main>

      <footer className="itm-footer">
        <SocialBar />
      </footer>

      {activeProject && !isFullscreenViewer && (
        <div className="itm-overlay">
          <div className="itm-window itm-fullscreen-window">
            <div className="itm-window-header">
              <span className="itm-window-title">🗁 {activeProject.title}</span>
              <button
                type="button"
                className="itm-window-close-btn"
                aria-label="Close"
                onClick={handleBackToExplorer}
              >
                ✕
              </button>
            </div>

            <div className="itm-detail-body">
              {activeProject.isCustomViewer ? (
                resolveViewer(activeProject, (src, alt) => setMobileLightbox({ src, alt }))
              ) : (
                <>
                  <img
                    src={activeProject.previewImage}
                    alt={activeProject.title}
                    className="itm-detail-preview-img"
                  />
                  <div className="itm-detail-info">
                    <p className="itm-proj-category">{activeProject.category}</p>
                    <h2 className="itm-proj-title">{activeProject.title}</h2>
                    <p className="itm-proj-desc">{activeProject.description}</p>
                    <div className="itm-tech-stack">
                      {activeProject.techStack.map(tech => (
                        <span key={tech} className="itm-tech-tag">{tech}</span>
                      ))}
                    </div>
                    {activeProject.demoLink && (
                      <div className="itm-project-links">
                        <a
                          href={activeProject.demoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="itm-btn itm-btn--muted"
                        >
                          Live Demo →
                        </a>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="itm-window-footer">
              <button type="button" className="itm-btn itm-btn--muted" onClick={handleBackToExplorer}>
                ← Back to files
              </button>
            </div>
          </div>
        </div>
      )}

      {isResumeOpen && (
        <div className="itm-overlay">
          <div className="itm-window itm-fullscreen-window">
            <div className="itm-window-header">
              <span className="itm-window-title">🗎 resume_viewer.exe</span>
              <button
                type="button"
                className="itm-window-close-btn"
                aria-label="Close resume"
                onClick={() => setIsResumeOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="itm-detail-body">
              <ResumeViewer bare={true} />
            </div>

            <div className="itm-window-footer">
              <a
                href="/Reyes-Resume.pdf"
                download="Reyes-Resume.pdf"
                className="itm-btn"
              >
                Download File
              </a>
              <button
                type="button"
                className="itm-btn itm-btn--muted"
                onClick={() => setIsResumeOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {isEmailOpen && (
        <div className="itm-overlay">
          <form
            className="itm-window itm-fullscreen-window"
            onSubmit={handleSendEmail}
          >
            <div className="itm-window-header">
              <span className="itm-window-title">✉ gmail_sender.exe</span>
              <button
                type="button"
                className="itm-window-close-btn"
                aria-label="Close email"
                onClick={() => setIsEmailOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="itm-detail-body">
              <div className="itm-email-body">

                <div className="itm-email-row">
                  <span className="itm-email-label">To:</span>
                  <input
                    type="text"
                    className="itm-email-input itm-input--static"
                    value="technofiona607@gmail.com"
                    disabled
                    readOnly
                  />
                </div>

                <div className="itm-email-row">
                  <span className="itm-email-label">Subject:</span>
                  <input
                    type="text"
                    className="itm-email-input"
                    placeholder="Project Inquiry / Job Opportunity"
                    value={emailSubject}
                    onChange={e => setEmailSubject(e.target.value)}
                    required
                  />
                </div>

                <div className="itm-email-row">
                  <span className="itm-email-label">Cloud Link:</span>
                  <div className="itm-input-stack">
                    <input
                      type="url"
                      className="itm-email-input"
                      placeholder="Paste Google Drive / Dropbox link here..."
                      value={cloudLink}
                      onChange={e => setCloudLink(e.target.value)}
                    />
                    <span className="itm-field-note">
                      ⚠ Make sure to enable public sharing access permissions!
                    </span>
                  </div>
                </div>

                <div className="itm-email-row itm-email-row--grow">
                  <span className="itm-email-label">Message:</span>
                  <textarea
                    className="itm-email-textarea"
                    placeholder="Type your transmission details here..."
                    value={emailMessage}
                    onChange={e => setEmailMessage(e.target.value)}
                    required
                  />
                </div>

              </div>
            </div>

            <div className="itm-window-footer">
              <button type="submit" className="itm-btn itm-btn--primary">
                Send Mail
              </button>
              <button
                type="button"
                className="itm-btn itm-btn--muted"
                onClick={() => setIsEmailOpen(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {mobileLightbox && (
        <Lightbox
          src={mobileLightbox.src}
          alt={mobileLightbox.alt}
          onClose={() => setMobileLightbox(null)}
          mobileMode={true}
        />
      )}

    </div>
  );
};

export default ITMobile;