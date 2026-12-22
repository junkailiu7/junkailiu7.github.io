import { useMemo, useState } from 'react';
import { sampleRollouts } from './utils/researchRollouts';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import ResearchInterests from './components/ResearchInterests';
import Publications from './components/Publications';
import Experience from './components/Experience';
import Footer from './components/Footer';
import './App.css';
import "./css/Typography.css";
import News from "./components/News.jsx";
import Service from "./components/Service.jsx";
import AcademicBackground from "./components/AcademicBackground.jsx";
import Visitors from "./components/Visitors.jsx";

function App() {
    const [sample, setSample] = useState(0);
    const tracks = useMemo(() => sampleRollouts(sample), [sample]);

    return (
        <div className="App">
            <a className="skip-link" href="#main-content">Skip to content</a>
            <Header />
            <div className="main-layout">
                <div className="left-hero">
                    <Hero />
                </div>
                <main className="right-content" id="main-content">
                    <div className="content-shell">
                        <About tracks={tracks} sample={sample} onResample={() => setSample(n => n + 1)} />
                        <News />
                        <ResearchInterests />
                        <Publications tracks={tracks} />
                        <Experience />
                        <AcademicBackground />
                        <Service />
                        <Visitors />
                    </div>
                    <Footer />
                </main>
            </div>
        </div>
    );
}

export default App;
