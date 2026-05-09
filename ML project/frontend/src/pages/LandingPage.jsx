import { Link } from 'react-router-dom';
import { BrainCircuit, Target, FileCheck, ArrowRight, Briefcase } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen gradient-bg font-sans selection:bg-white/30 selection:text-white overflow-x-hidden text-white">
      {/* Navbar */}
      <nav className="fixed w-full top-0 z-50 bg-white/10 backdrop-blur-lg border-b border-white/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary-600 shadow-md transform hover:rotate-12 transition-transform duration-300">
                <Briefcase size={26} />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                NextGen<span className="text-white/80">Intern</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-white hover:text-white/80 font-semibold transition px-4 py-2 hidden sm:block">Sign In</Link>
              <Link to="/login" className="px-6 py-2.5 bg-white text-primary-600 rounded-full font-semibold hover:bg-gray-50 transition shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center gap-2 transform duration-200">
                Get Started <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-32 pb-20 sm:pt-40 sm:pb-24 lg:pb-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/20 border border-white/30 backdrop-blur-md shadow-sm text-white font-semibold text-sm mb-10 hover:shadow-md transition-shadow">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            <span>AI-Driven Career Matching is Live</span>
          </div>
          
          {/* Headline */}
          <h1 className="text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.1] mb-8 relative drop-shadow-sm">
            Accelerate Your Career <br className="hidden sm:block" />
            <span className="text-white/90">
              With Artificial Intelligence
            </span>
          </h1>
          
          <p className="mt-6 max-w-2xl text-xl text-white/80 mx-auto font-medium leading-relaxed mb-12">
            Upload your resume and let our advanced AI instantly match your skills to top global opportunities. We bridge the gap between emerging talent and industry demands.
          </p>
          
          {/* CTA */}
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Link to="/login" className="px-8 py-4 bg-white text-primary-600 rounded-full font-bold text-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-3">
              Start  <ArrowRight size={20} />
            </Link>
          </div>

          {/* Social Proof */}
          <div className="mt-16 sm:mt-24">
            <p className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-6">Trusted by Future Leaders from</p>
            <div className="flex justify-center gap-8 sm:gap-16 opacity-60 flex-wrap">
              <div className="text-2xl font-bold font-serif text-white">GOOGLE</div>
              <div className="text-2xl font-bold font-sans text-white">MICROSOFT</div>
              <div className="text-2xl font-bold font-mono text-white">AMAZON</div>
              <div className="text-2xl font-bold font-serif italic text-white">META</div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="py-24 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black text-white tracking-tight">Platform Capabilities</h2>
            <p className="mt-5 text-xl text-white/80 font-medium">Everything you need to land your perfect role.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-10 rounded-3xl shadow-lg border border-white/20 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
              <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center mb-8">
                <BrainCircuit size={32} strokeWidth={2.5} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">AI Recommendations</h3>
              <p className="text-gray-600 leading-relaxed font-medium">
                Our algorithm processes millions of data points to pair your unique skill set with internships that align seamlessly with your career trajectory.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-10 rounded-3xl shadow-lg border border-white/20 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
              <div className="w-16 h-16 bg-secondary-100 text-secondary-600 rounded-2xl flex items-center justify-center mb-8">
                <FileCheck size={32} strokeWidth={2.5} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">ATS Optimization</h3>
              <p className="text-gray-600 leading-relaxed font-medium">
                Receive an instant ATS score. Identify missing keywords and enhance your resume to beat automated tracking systems with zero effort.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-10 rounded-3xl shadow-lg border border-white/20 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-8">
                <Target size={32} strokeWidth={2.5} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Skill Gap Analysis</h3>
              <p className="text-gray-600 leading-relaxed font-medium">
                Pinpoint exact missing skills for your desired roles. Follow personalized, actionable roadmaps to become the ideal candidate faster.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/20 py-12 bg-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-600 shadow-md">
               <Briefcase size={20} />
            </div>
            <span className="text-xl font-black text-white tracking-tight">NextGen<span className="text-white/80">Intern</span></span>
          </div>
          <p className="text-white/70 font-medium text-center md:text-left">
            © {new Date().getFullYear()} NextGenIntern Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
