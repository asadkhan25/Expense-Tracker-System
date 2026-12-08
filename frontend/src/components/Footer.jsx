import { FiGithub, FiMail, FiLinkedin, FiCode } from 'react-icons/fi';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="app-footer">
            <div className="footer-content">
                <div className="footer-brand">
                    <div className="footer-logo">
                        <FiCode size={24} />
                    </div>
                    <div className="footer-info">
                        <h3 className="footer-name">Asad Khan</h3>
                        <p className="footer-title">FULL STACK DEV</p>
                    </div>
                </div>

                <div className="footer-copyright">
                    <p>© {currentYear} Asad Khan. All Rights Reserved.</p>
                </div>

                <div className="footer-links">
                    <a
                        href="https://github.com/asadkhan25"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link"
                        aria-label="GitHub"
                    >
                        <FiGithub size={20} />
                    </a>
                    <a
                        href="https://www.linkedin.com/in/asad-reactdev/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link"
                        aria-label="LinkedIn"
                    >
                        <FiLinkedin size={20} />
                    </a>
                    <a
                        href="mailto:asadkhan.ak.786.25@gmail.com"
                        className="footer-link"
                        aria-label="Email"
                    >
                        <FiMail size={20} />
                    </a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
