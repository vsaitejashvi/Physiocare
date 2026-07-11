import prisma from '@/lib/prisma';
import { auth } from '@/auth';
import { Navbar } from '@/components/layout/navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Activity, Award, Clock, Users, Shield, HeartPulse,
  ChevronRight, HelpCircle, Phone, MapPin, Mail, BookOpen,
  Smile, ShieldCheck, ArrowRight, Star
} from 'lucide-react';
import Link from 'next/link';
import ScrollAnimate from '@/components/scroll-animate';

export const revalidate = 0;

export default async function Home() {
  const session = await auth();

  const services = [
    {
      title: "Sports Injury Rehab",
      desc: "Comprehensive rehabilitation plans for ligament tears, muscle strain, sprains, and kinetic chain correction to restore athletic performance.",
      icon: Activity,
      color: "text-primary bg-primary/10"
    },
    {
      title: "Neuro Rehabilitation",
      desc: "Neuro-motor re-education for stroke survivors, Parkinson's disease, and spinal cord decompression support to reclaim functional autonomy.",
      icon: ShieldCheck,
      color: "text-secondary bg-secondary/10"
    },
    {
      title: "Musculoskeletal Care",
      desc: "Manual dry needling, joint manipulation, and post-isometric relaxation protocols targeting mechanical neck pain and chronic disc disorders.",
      icon: HeartPulse,
      color: "text-primary bg-primary/10"
    },
    {
      title: "Geriatric Wellness & Balance",
      desc: "Proprioceptive balance boards and fall prevention training designed for osteoporosis and knee osteoarthritis care in seniors.",
      icon: Users,
      color: "text-secondary bg-secondary/10"
    },
    {
      title: "Cardiopulmonary Fitness",
      desc: "Graduated aerobic conditioning, thoracic expansion exercises, and post-CABG breathing mechanics to optimize pulmonary capacity.",
      icon: Award,
      color: "text-primary bg-primary/10"
    },
    {
      title: "Chiropractic Adjustments",
      desc: "Advanced spinal decompression, myofascial trigger point release, and postural alignment to eliminate repetitive strain injuries.",
      icon: Shield,
      color: "text-secondary bg-secondary/10"
    }
  ];

  const faqs = [
    {
      q: "Do I need a doctor's referral to book an assessment?",
      a: "No referral is required. You can register directly as a walk-in patient or secure an advance appointment through our online portal."
    },
    {
      q: "What payment methods do you accept at the clinic?",
      a: "We accept Cash, UPI / Online Transfers, and Debit/Credit Cards. Custom package payments are processed directly at the front reception counter."
    },
    {
      q: "How long does a typical physiotherapy session last?",
      a: "The initial clinical assessment takes about 45 to 60 minutes. Subsequent daily follow-up sessions range from 30 to 45 minutes depending on the therapy plan."
    },
    {
      q: "Can I choose my preferred attending physiotherapist?",
      a: "Yes, our registry allows you to select a specific specialist or choose a general assignment when scheduling a session online."
    }
  ];

  const testimonials = [
    {
      name: "Amit Malhotra",
      role: "Marathon Runner",
      comment: "The sports rehab team at GCU helped me recover from an ACL tear in record time. The visual pain charts and progressive exercises were incredibly descriptive.",
      rating: 5
    },
    {
      name: "Sujata Sen",
      role: "Corporate Executive",
      comment: "Severe cervical spine pain made it hard to work. After 10 sessions of manual joint adjustments and ergonomic retraining, I am completely pain-free.",
      rating: 5
    },
    {
      name: "Major Dev Singh (Retd.)",
      role: "Senior Citizen",
      comment: "Post-stroke mobility was a huge hurdle. Dr. Sarah's neurological rehabilitation balance training gave me back my strength and independence.",
      rating: 5
    }
  ];

  return (
    <div id="home" className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-300">
      <Navbar user={session?.user} />

      {/* Hero Section */}
      <section className="relative z-10 py-20 lg:py-32 overflow-hidden flex items-center justify-center border-b border-border">
        <div className="absolute top-[-10%] left-[-15%] w-[55%] h-[55%] rounded-full bg-primary/10 blur-3xl animate-pulse" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[60%] h-[60%] rounded-full bg-secondary/10 blur-3xl animate-pulse" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-6 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
              <HeartPulse className="w-3.5 h-3.5" />
              <span>Premium Quality Physiotherapy Care</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
              Elevating Mobility. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                Restoring Health.
              </span>
            </h1>

            <p className="text-base text-zinc-650 dark:text-zinc-300 leading-relaxed max-w-xl">
              GCU PhysioCare provides evidence-based, scientific rehabilitation services. Log in to access clinic check-ins, medical pain mapping, and custom exercise regimens tailored to your anatomy.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
              <Link href="/register">
                <button className="h-12 px-8 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20 active:scale-95 transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer">
                  Book Appointment
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/physios">
                <button className="h-12 px-8 border border-border text-foreground hover:bg-muted/40 font-bold rounded-xl transition-all text-xs uppercase tracking-wider flex items-center justify-center cursor-pointer">
                  Meet Our Physios
                </button>
              </Link>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-border max-w-md">
              <div>
                <p className="text-3xl font-extrabold text-primary">10k+</p>
                <p className="text-[10px] text-zinc-550 dark:text-zinc-500 uppercase font-semibold">Patients Served</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-secondary">13</p>
                <p className="text-[10px] text-zinc-550 dark:text-zinc-500 uppercase font-semibold">Specialists</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-accent">99%</p>
                <p className="text-[10px] text-zinc-550 dark:text-zinc-500 uppercase font-semibold">Satisfaction</p>
              </div>
            </div>
          </div>

          {/* Graphical Presentation Image */}
          <div className="relative justify-self-center lg:justify-self-end w-full max-w-[480px] h-[340px] sm:h-[400px] rounded-3xl overflow-hidden border border-border shadow-2xl bg-card flex items-center justify-center animate-in fade-in slide-in-from-right-6 duration-700">
            <img 
              src="/physiotherapy_hero.png" 
              alt="GCU PhysioCare Clinic Rehabilitation Room" 
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070A08]/70 via-transparent to-transparent flex flex-col justify-end p-6">
              <h3 className="text-base font-extrabold text-white">GCU PhysioCare Rehab Suite</h3>
              <p className="text-[10px] text-zinc-200 mt-1 leading-relaxed max-w-xs">
                Premium modern facilities and digital mapping records to track every physical therapy session.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          <div className="space-y-6">
            <Badge variant="outline" className="text-primary border-primary/20 uppercase tracking-widest font-semibold px-3 py-1 text-[10px]">
              Who We Are
            </Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-none">
              Dedicated to Rebuilding Physical Vitality
            </h2>
            <p className="text-sm text-zinc-650 dark:text-zinc-350 leading-relaxed">
              At GCU PhysioCare, we understand that recovery is more than just pain relief. Our clinical environment utilizes cutting-edge visual body charts, therapeutic posture correction machines, and highly targeted physical training frameworks.
            </p>
            <p className="text-sm text-zinc-650 dark:text-zinc-355 leading-relaxed">
              Whether you are an elite athlete recovering from orthopedic surgery, or a senior seeking balance rehabilitation, our state-of-the-art diagnostic and follow-up tracking systems ensure that every care milestone is recorded and optimized.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-xs">
              <div className="flex items-center gap-2 text-foreground font-semibold">
                <span className="p-1 bg-primary/10 text-primary rounded">✓</span>
                <span>Individualized Assessment</span>
              </div>
              <div className="flex items-center gap-2 text-foreground font-semibold">
                <span className="p-1 bg-primary/10 text-primary rounded">✓</span>
                <span>Advanced Pain Mapping</span>
              </div>
              <div className="flex items-center gap-2 text-foreground font-semibold">
                <span className="p-1 bg-primary/10 text-primary rounded">✓</span>
                <span>Structured Day Packages</span>
              </div>
              <div className="flex items-center gap-2 text-foreground font-semibold">
                <span className="p-1 bg-primary/10 text-primary rounded">✓</span>
                <span>Certified Clinical Doctors</span>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-3xl border border-border bg-card shadow-sm space-y-6">
            <h3 className="font-extrabold text-lg text-foreground border-b border-border pb-3">Why Choose GCU?</h3>

            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="p-2.5 bg-primary/10 text-primary rounded-xl h-fit shrink-0">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground">Patient-Centric Technology</h4>
                  <p className="text-[11px] text-zinc-555 dark:text-zinc-400 mt-0.5 leading-relaxed">
                    Digital body charts help you visualize and track pain progress, while custom HEP sheets detail home exercise programs with clear explanations.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-2.5 bg-secondary/10 text-secondary rounded-xl h-fit shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground">Time-Slot Reservation</h4>
                  <p className="text-[11px] text-zinc-555 dark:text-zinc-400 mt-0.5 leading-relaxed">
                    Select a preferred time slot or register as a walk-in. Our clinic queue board keeps scheduling transparent.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-muted/40 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="outline" className="text-primary border-primary/20 uppercase tracking-widest font-semibold px-3 py-1 text-[10px]">
              Clinical Focus Areas
            </Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-none">
              Specialized Physiotherapy Services
            </h2>
            <p className="text-sm text-zinc-555 dark:text-zinc-400 leading-relaxed">
              We provide tailored treatment methodologies spanning multiple therapeutic disciplines to ensure comprehensive musculoskeletal recovery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((srv, idx) => {
              const Icon = srv.icon;
              const delays = ["delay-100", "delay-200", "delay-300", "delay-100", "delay-200", "delay-300"];
              return (
                <ScrollAnimate key={idx} delayClass={delays[idx]} className="flex">
                  <div className="p-6 rounded-2xl border border-border bg-card hover:shadow-xl transition-all duration-300 group flex flex-col justify-between w-full hover:-translate-y-1">
                    <div className="space-y-4">
                      <div className={`p-3 rounded-xl w-fit ${srv.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-foreground text-lg group-hover:text-primary transition-colors">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-zinc-555 dark:text-zinc-400 leading-relaxed">
                        {srv.desc}
                      </p>
                    </div>
                  </div>
                </ScrollAnimate>
              );
            })}
          </div>

        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="outline" className="text-primary border-primary/20 uppercase tracking-widest font-semibold px-3 py-1 text-[10px]">
            Therapy Process
          </Badge>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-none">
            Your Path to Recovery
          </h2>
          <p className="text-sm text-zinc-555 dark:text-zinc-400 leading-relaxed">
            Our systematic patient journey is optimized for convenience, accurate documentation, and consistent follow-up care.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative overflow-hidden">
          <ScrollAnimate delayClass="delay-100" className="flex">
            <div className="p-5 rounded-2xl border border-border bg-card space-y-3 shadow-md hover:shadow-lg transition-all duration-350 hover:-translate-y-1 w-full">
              <span className="text-3xl font-black text-primary/20">01</span>
              <h4 className="font-bold text-sm text-foreground">Online Registration</h4>
              <p className="text-xs text-zinc-555 dark:text-zinc-400 leading-relaxed">
                Register details and state your primary complaint or select a preferred therapist online.
              </p>
            </div>
          </ScrollAnimate>

          <ScrollAnimate delayClass="delay-200" className="flex">
            <div className="p-5 rounded-2xl border border-border bg-card space-y-3 shadow-md hover:shadow-lg transition-all duration-350 hover:-translate-y-1 w-full">
              <span className="text-3xl font-black text-primary/20">02</span>
              <h4 className="font-bold text-sm text-foreground">Clinical Assessment</h4>
              <p className="text-xs text-zinc-555 dark:text-zinc-400 leading-relaxed">
                The assigned clinician conducts orthopedic special tests and logs pain markers visually.
              </p>
            </div>
          </ScrollAnimate>

          <ScrollAnimate delayClass="delay-300" className="flex">
            <div className="p-5 rounded-2xl border border-border bg-card space-y-3 shadow-md hover:shadow-lg transition-all duration-350 hover:-translate-y-1 w-full">
              <span className="text-3xl font-black text-primary/20">03</span>
              <h4 className="font-bold text-sm text-foreground">Therapy & Care Package</h4>
              <p className="text-xs text-zinc-555 dark:text-zinc-400 leading-relaxed">
                Choose a multi-day recovery package tailored to rehabilitation goals and clinical assessments.
              </p>
            </div>
          </ScrollAnimate>

          <ScrollAnimate delayClass="delay-400" className="flex">
            <div className="p-5 rounded-2xl border border-border bg-card space-y-3 shadow-md hover:shadow-lg transition-all duration-350 hover:-translate-y-1 w-full">
              <span className="text-3xl font-black text-primary/20">04</span>
              <h4 className="font-bold text-sm text-foreground">HEP & Progression</h4>
              <p className="text-xs text-zinc-555 dark:text-zinc-400 leading-relaxed">
                Access follow-up summaries, download custom exercise PDFs, and track daily progress.
              </p>
            </div>
          </ScrollAnimate>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-muted/40 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="outline" className="text-primary border-primary/20 uppercase tracking-widest font-semibold px-3 py-1 text-[10px]">
              Patient Testimonials
            </Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-none">
              Success Stories From Our Patients
            </h2>
            <p className="text-sm text-zinc-555 dark:text-zinc-400 leading-relaxed">
              See how our certified clinical methodologies and dedicated practitioners have transformed lives.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <div key={idx} className="p-6 rounded-2xl border border-border bg-card flex flex-col justify-between space-y-4 hover:shadow-lg transition-shadow duration-300">
                <div className="space-y-2">
                  <div className="flex gap-0.5 text-primary">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-zinc-555 dark:text-zinc-400 italic leading-relaxed">
                    "{t.comment}"
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground">{t.name}</h4>
                  <span className="text-[10px] text-zinc-555 dark:text-zinc-500 uppercase tracking-wider font-semibold">{t.role}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FAQs Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="outline" className="text-primary border-primary/20 uppercase tracking-widest font-semibold px-3 py-1 text-[10px]">
            Inquiries
          </Badge>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground leading-none">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-zinc-555 dark:text-zinc-400 leading-relaxed">
            Have questions about operations or appointment scheduling? Check common answers below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {faqs.map((faq, idx) => (
            <div key={idx} className="p-5 rounded-2xl border border-border bg-card space-y-2">
              <h4 className="font-bold text-sm text-foreground flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                {faq.q}
              </h4>
              <p className="text-xs text-zinc-555 dark:text-zinc-400 leading-relaxed pl-6">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-card text-foreground border-t border-border pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-border">

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-foreground">
              <Activity className="w-6 h-6 text-primary animate-pulse" />
              <span className="font-extrabold text-base tracking-tight">GCU PhysioCare</span>
            </div>
            <p className="text-xs leading-relaxed max-w-xs text-zinc-555 dark:text-zinc-400">
              GCU PhysioCare Clinic is a modern rehabilitation center located at Sector 15 Metro Precinct, providing scientific physical therapies.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-foreground uppercase tracking-wider">Contact Info</h4>
            <div className="space-y-2 text-xs text-zinc-555 dark:text-zinc-400">
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Sector 15, GCU Metro Prec., Delhi, IN</p>
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> +91 98765 43210</p>
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /> clinical@gcuclinic.com</p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-foreground uppercase tracking-wider">Actions</h4>
            <div className="flex flex-col gap-2 text-xs font-semibold">
              <Link href="/register" className="hover:text-primary transition-colors text-zinc-555 dark:text-zinc-400">
                Book Appointment
              </Link>
              <Link href="/physios" className="hover:text-primary transition-colors text-zinc-555 dark:text-zinc-400">
                Attending Clinicians
              </Link>
              <Link href="/login" className="hover:text-primary transition-colors text-zinc-555 dark:text-zinc-400">
                Staff Login Portal
              </Link>
            </div>
          </div>

        </div>

        <p className="text-center text-[10px] text-zinc-555 dark:text-zinc-500 mt-8">
          © {new Date().getFullYear()} GCU PhysioCare Clinic. All Rights Reserved. All medical treatment requires clinical assessment.
        </p>
      </footer>
    </div>
  );
}
