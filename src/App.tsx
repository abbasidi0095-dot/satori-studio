"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  FigmaLogo,
  GithubLogo,
  Sparkle,
  CursorClick,
  PaperPlaneTilt,
  Shapes,
  BezierCurve
} from "@phosphor-icons/react";
import { Dock, DockIcon, DockItem, DockLabel } from "@/components/core/dock";
import { AnimatedBackground } from "@/components/core/animated-background";
import { InView } from "@/components/core/in-view";

// Custom Magnetic Card component for Tile 1
function MagneticCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.15; // spring dampening
    const y = (e.clientY - rect.top - rect.height / 2) * 0.15;
    setCoords({ x, y });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ x: 0, y: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className={`relative transition-all duration-300 ease-out ${className}`}
      style={{
        transform: isHovered ? `translate3d(${coords.x}px, ${coords.y}px, 0) scale(1.02)` : "translate3d(0,0,0) scale(1)",
        boxShadow: isHovered ? "0 20px 40px -15px rgba(59, 130, 246, 0.15)" : "0 4px 20px -10px rgba(0,0,0,0.3)",
      }}
    >
      {children}
    </div>
  );
}

// Live Counter component for Tile 4
function AnimatedCounter({ value, duration = 2 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrameId: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeProgress * value));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          startTime = null;
          animationFrameId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, [value, duration]);

  return <span ref={ref}>{count}</span>;
}

// Interactive Text Scramble for Tile 2
function TextScramble({ phrases }: { phrases: string[] }) {
  const [index, setIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const chars = "!<>-_\\/[]{}—=+*^?#________";

  useEffect(() => {
    let frame = 0;
    let animationFrameId: number;
    const targetPhrase = phrases[index];

    const scramble = () => {
      frame++;
      const length = targetPhrase.length;
      let scrambled = "";
      
      for (let i = 0; i < length; i++) {
        if (i < frame / 3) {
          scrambled += targetPhrase[i];
        } else {
          scrambled += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      setDisplayText(scrambled);

      if (frame < length * 3) {
        animationFrameId = requestAnimationFrame(scramble);
      }
    };

    frame = 0;
    animationFrameId = requestAnimationFrame(scramble);

    const interval = setTimeout(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, 4500);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(interval);
    };
  }, [index, phrases]);

  return <span className="font-mono text-zinc-100 tracking-wide">{displayText}</span>;
}

const testimonials = [
  {
    quote: "Satori completely redefined our product presentation. Elegant micro-motion, pristine layouts, absolute perfection.",
    author: "Helena Vance",
    role: "VP Design, Vercel"
  },
  {
    quote: "Their focus on details, typography, and clean interactions is unmatched in the industry. Highly recommended.",
    author: "Marcus Aurel",
    role: "Founder, Chrono Labs"
  }
];

// Social Proof Testimonial Carousel for Tile 5
function MiniTestimonial() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-full flex flex-col justify-between">
      <div className="h-[90px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="text-sm md:text-base text-zinc-300 italic leading-relaxed font-sans"
          >
            "{testimonials[index].quote}"
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between border-t border-zinc-900/60 pt-4 mt-2">
        <div className="flex flex-col text-left">
          <span className="text-xs font-semibold text-zinc-100">{testimonials[index].author}</span>
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider">{testimonials[index].role}</span>
        </div>
        <div className="flex gap-1">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${i === index ? "bg-blue-500 w-3" : "bg-zinc-800"}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [_activeTab, setActiveTab] = useState<string | null>("Home");
  const [formState, setFormState] = useState({ name: "", email: "", project: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name || !formState.email) return;
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormState({ name: "", email: "", project: "" });
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-200 selection:bg-blue-500/20 selection:text-blue-400 relative">
      {/* Dynamic Background Mesh Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(59,130,246,0.06),transparent_100%)] pointer-events-none" />

      {/* FLOATING HEADER / NAVBAR */}
      <header className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4">
        <div className="flex items-center justify-between w-full max-w-4xl border border-white/5 bg-black/40 backdrop-blur-md rounded-full px-6 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
            <span className="font-mono text-xs font-bold tracking-[0.25em] text-zinc-100 uppercase">
              Satori
            </span>
          </div>

          {/* Nav Links with Custom Animated Hover Indicator */}
          <nav className="hidden md:flex items-center gap-1">
            <AnimatedBackground
              defaultValue="Home"
              onValueChange={(id) => setActiveTab(id)}
              className="bg-white/5 rounded-full"
              enableHover
            >
              <a href="#home" data-id="Home" className="px-4 py-1 text-xs text-zinc-400 data-[checked=true]:text-zinc-100 hover:text-zinc-200 transition-colors">Home</a>
              <a href="#bento" data-id="Features" className="px-4 py-1 text-xs text-zinc-400 data-[checked=true]:text-zinc-100 hover:text-zinc-200 transition-colors">Visuals</a>
              <a href="#connect" data-id="Connect" className="px-4 py-1 text-xs text-zinc-400 data-[checked=true]:text-zinc-100 hover:text-zinc-200 transition-colors">Connect</a>
            </AnimatedBackground>
          </nav>

          {/* Single Focused CTA */}
          <div className="flex items-center">
            <a
              href="#connect"
              className="group relative inline-flex items-center justify-center rounded-full bg-zinc-100 text-zinc-950 font-mono text-[10px] font-bold px-4 py-1.5 hover:bg-zinc-200 transition-colors shadow-sm active:scale-[0.98] duration-150"
            >
              Collaborate
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="home" className="relative min-h-[100dvh] flex flex-col justify-center max-w-5xl mx-auto px-6 pt-24 md:pt-16 pb-12">
        <InView
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          variants={{
            hidden: { opacity: 0, y: 30 },
            visible: { opacity: 1, y: 0 }
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left aligned high-end Copy Column (Max 4 Text Elements) */}
            <div className="lg:col-span-7 flex flex-col text-left">
              {/* Element 1: Eyebrow label (restrained to only hero) */}
              <div className="inline-flex items-center gap-2 mb-6">
                <span className="px-2 py-0.5 rounded border border-blue-500/10 bg-blue-500/5 text-blue-400 font-mono text-[9px] uppercase tracking-widest">
                  Studio // 2026
                </span>
              </div>

              {/* Element 2: Display Headline (Max 2 lines, Italic descender clearance) */}
              <h1 className="text-4xl md:text-[56px] leading-[1.08] font-medium tracking-tighter text-zinc-100 mb-6 max-w-lg">
                Crafting digital <br />
                <span className="italic font-serif font-light text-blue-400 pb-1 inline-block">presences</span> that move.
              </h1>

              {/* Element 3: Subtext (Restrained to max 20 words) */}
              <p className="text-zinc-400 text-base md:text-lg font-light leading-relaxed max-w-[28ch] mb-8">
                We design cinematic, interactive interfaces for brands that refuse to blend into the AI background noise.
              </p>

              {/* Element 4: CTA (Exactly one primary intention, full-pill) */}
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#connect"
                  className="group inline-flex items-center gap-2 rounded-full bg-zinc-100 text-zinc-950 font-mono text-xs font-bold px-6 py-3 hover:bg-zinc-200 transition-colors shadow-sm active:scale-[0.98] duration-150"
                >
                  Start Project
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </a>
                <a
                  href="#bento"
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 hover:bg-white/5 text-zinc-300 font-mono text-xs font-medium px-6 py-3 transition-colors active:scale-[0.98] duration-150"
                >
                  Explore Studio
                </a>
              </div>
            </div>

            {/* Right aligned Interactive Dock Column */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="relative p-8 rounded-3xl border border-white/5 bg-zinc-900/10 backdrop-blur-sm w-full max-w-sm flex flex-col items-center justify-center min-h-[300px] overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-10">Interactive Studio OS</span>
                
                {/* 21st Dev Dock Component from motion-primitives */}
                <Dock className="shadow-2xl">
                  <DockItem onClick={() => console.log("Framer")}>
                    <DockLabel>Creative Core</DockLabel>
                    <DockIcon>
                      <BezierCurve className="h-5 w-5 text-blue-400" />
                    </DockIcon>
                  </DockItem>
                  <DockItem onClick={() => console.log("Figma")}>
                    <DockLabel>Design Spec</DockLabel>
                    <DockIcon>
                      <FigmaLogo className="h-5 w-5 text-zinc-100" />
                    </DockIcon>
                  </DockItem>
                  <DockItem onClick={() => console.log("Code")}>
                    <DockLabel>Dev Sandbox</DockLabel>
                    <DockIcon>
                      <GithubLogo className="h-5 w-5 text-zinc-300" />
                    </DockIcon>
                  </DockItem>
                  <DockItem onClick={() => console.log("WebGL")}>
                    <DockLabel>3D Canvas</DockLabel>
                    <DockIcon>
                      <Shapes className="h-5 w-5 text-zinc-200" />
                    </DockIcon>
                  </DockItem>
                </Dock>
              </div>
            </div>
          </div>
        </InView>
      </section>

      {/* TRUSTED BY LOGO WALL (Strictly Under the Hero, Monochrome SVGs) */}
      <section className="border-y border-zinc-900/80 bg-[#09090b] py-8 overflow-hidden">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.2em] font-semibold">
              Powering Visionaries
            </span>
            <div className="flex flex-wrap items-center gap-8 md:gap-12 opacity-40 hover:opacity-75 transition-opacity duration-300">
              <div className="flex items-center gap-2 text-zinc-300 font-mono text-xs font-semibold">
                <span className="font-bold text-zinc-100 tracking-wider">▲</span> VERCEL
              </div>
              <div className="flex items-center gap-1.5 text-zinc-300 font-mono text-xs font-semibold">
                <FigmaLogo className="w-4 h-4 text-zinc-100" /> Figma
              </div>
              <div className="flex items-center gap-2 text-zinc-300 font-mono text-xs font-semibold">
                <span className="font-bold text-zinc-100 tracking-wide">❖</span> STRIPE
              </div>
              <div className="flex items-center gap-1.5 text-zinc-300 font-mono text-xs font-semibold">
                <GithubLogo className="w-4 h-4 text-zinc-100" /> GitHub
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENTO GRID FEATURE SECTION */}
      <section id="bento" className="py-24 max-w-5xl mx-auto px-6">
        <InView>
          <div className="text-left mb-16">
            {/* Restrained single-eyebrow for features */}
            <span className="px-2 py-0.5 rounded border border-blue-500/10 bg-blue-500/5 text-blue-400 font-mono text-[9px] uppercase tracking-widest mb-4 inline-block">
              capabilities
            </span>
            <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-zinc-100 max-w-lg">
              Engineered for absolute impact.
            </h2>
            <p className="text-zinc-400 text-sm md:text-base font-light max-w-md mt-2">
              Every card below is an active visual node, blending performance with sophisticated motion physics.
            </p>
          </div>
        </InView>

        {/* Bento Grid with exactly 5 tiles for exact rhythm */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tile 1: 2x2 Span - Motion Physics Lab */}
          <div className="md:col-span-2 md:row-span-2 rounded-3xl border border-white/5 bg-zinc-900/20 backdrop-blur-sm p-8 flex flex-col justify-between overflow-hidden min-h-[400px] relative group">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_10%,rgba(59,130,246,0.04),transparent_60%)] pointer-events-none" />
            <div className="z-10 text-left">
              <span className="text-[10px] font-mono text-blue-500 uppercase tracking-widest">Active Canvas</span>
              <h3 className="text-xl font-medium text-zinc-100 mt-2 mb-3">Dynamic Kinetic Playground</h3>
              <p className="text-sm text-zinc-400 max-w-xs font-light">
                Hover and drag below to experience physical magnetic spring systems responding in real-time.
              </p>
            </div>

            {/* Live Interactive Magnetic Sandbox inside Tile */}
            <div className="z-10 flex gap-4 mt-8 md:mt-0 justify-center items-center py-6">
              <MagneticCard className="w-24 h-24 rounded-2xl bg-zinc-900/60 border border-white/10 flex flex-col items-center justify-center p-4">
                <Sparkle className="w-6 h-6 text-blue-400 mb-2" />
                <span className="text-[9px] font-mono text-zinc-400">Tactile</span>
              </MagneticCard>
              <MagneticCard className="w-24 h-24 rounded-2xl bg-zinc-900/60 border border-white/10 flex flex-col items-center justify-center p-4">
                <CursorClick className="w-6 h-6 text-zinc-100 mb-2" />
                <span className="text-[9px] font-mono text-zinc-400">Spring</span>
              </MagneticCard>
              <MagneticCard className="w-24 h-24 rounded-2xl bg-zinc-900/60 border border-white/10 flex flex-col items-center justify-center p-4">
                <Shapes className="w-6 h-6 text-zinc-300 mb-2" />
                <span className="text-[9px] font-mono text-zinc-400">Vector</span>
              </MagneticCard>
            </div>

            <div className="z-10 text-left text-xs font-mono text-zinc-500 mt-4 md:mt-0">
              [ 01 // spring_physics_module.tsx ]
            </div>
          </div>

          {/* Tile 2: 1x2 Span - Interactive Code Text Scramble */}
          <div className="rounded-3xl border border-white/5 bg-zinc-900/20 backdrop-blur-sm p-8 flex flex-col justify-between overflow-hidden min-h-[300px] relative">
            <div className="text-left">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Type Engine</span>
              <h3 className="text-lg font-medium text-zinc-100 mt-2 mb-3">Typographic Fluidity</h3>
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                Our proprietary rendering system scrambles, formats, and transitions typographic layouts automatically.
              </p>
            </div>

            {/* Interactive Live Scrambler */}
            <div className="my-8 py-4 bg-black/40 border border-white/5 rounded-xl flex items-center justify-center min-h-[70px]">
              <TextScramble phrases={["CHROME_FINISH", "KINETIC_FLOW", "EPHEMERAL_CORE", "SATORI_EST"]} />
            </div>

            <div className="text-left text-xs font-mono text-zinc-500">
              [ 02 // text_scramble.mjs ]
            </div>
          </div>

          {/* Tile 3: 1x1 Span - Fluid Aesthetic Canvas */}
          <div className="rounded-3xl border border-white/5 bg-zinc-900/20 backdrop-blur-sm p-6 flex flex-col justify-between overflow-hidden min-h-[200px] relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-zinc-900/10 to-transparent opacity-30 pointer-events-none" />
            <div className="text-left z-10">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Atmosphere</span>
              <h3 className="text-base font-medium text-zinc-100 mt-1 mb-2">Ambient Shading</h3>
              <p className="text-[11px] text-zinc-400 font-light">
                Subtle backdrop canvas rendering organic mesh movements.
              </p>
            </div>
            
            {/* Custom Interactive Gradient Ambient Dot */}
            <div className="relative w-full h-12 rounded-lg bg-black/20 overflow-hidden border border-white/5 mt-4">
              <motion.div
                animate={{
                  x: [0, 80, -20, 0],
                  y: [0, -10, 10, 0],
                  scale: [1, 1.2, 0.8, 1],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute w-6 h-6 rounded-full bg-blue-500/25 blur-md"
              />
            </div>
          </div>

          {/* Tile 4: 1x1 Span - Live Growth Stats */}
          <div className="rounded-3xl border border-white/5 bg-zinc-900/20 backdrop-blur-sm p-6 flex flex-col justify-between overflow-hidden min-h-[200px]">
            <div className="text-left">
              <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest">performance</span>
              <div className="flex items-baseline gap-1 mt-4">
                <span className="text-4xl font-mono font-medium text-zinc-100 tracking-tight">
                  <AnimatedCounter value={99} />
                </span>
                <span className="text-blue-500 font-mono font-medium text-lg">%</span>
              </div>
              <h3 className="text-sm font-medium text-zinc-200 mt-2">Lighthouse Score</h3>
              <p className="text-[11px] text-zinc-400 font-light mt-1">
                Zero bloated abstractions. Just raw speed and pure code metrics.
              </p>
            </div>
          </div>

          {/* Tile 5: 2x1 Span - Curator Testimonial Slider */}
          <div className="md:col-span-2 rounded-3xl border border-white/5 bg-zinc-900/20 backdrop-blur-sm p-8 flex flex-col justify-between overflow-hidden min-h-[200px]">
            {/* Minimalist Quotes Slider (Max 3 lines of quote body) */}
            <MiniTestimonial />
          </div>
        </div>
      </section>

      {/* CONNECT / FORM SECTION (Symmetrical Form, Strict AA Contrast, Tactile CTA) */}
      <section id="connect" className="py-24 max-w-xl mx-auto px-6 relative">
        <InView>
          <div className="text-center mb-12">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block mb-3 animate-ping" />
            <h2 className="text-3xl font-medium tracking-tight text-zinc-100">
              Initiate Collaboration
            </h2>
            <p className="text-zinc-400 text-sm font-light mt-2 max-w-sm mx-auto">
              Ready to elevate your product spec with elite design engineering? Submit your brief below.
            </p>
          </div>
        </InView>

        <InView transition={{ delay: 0.2 }}>
          <form onSubmit={handleFormSubmit} className="space-y-6 text-left">
            {/* Name Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                required
                placeholder="e.g., Alexander Vance"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full bg-zinc-900/30 hover:bg-zinc-900/50 border border-white/5 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all duration-200"
              />
            </div>

            {/* Email Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                required
                placeholder="e.g., alex@agency.design"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                className="w-full bg-zinc-900/30 hover:bg-zinc-900/50 border border-white/5 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all duration-200"
              />
            </div>

            {/* Project Details Input */}
            <div className="flex flex-col gap-2">
              <label htmlFor="project" className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
                Project Scope
              </label>
              <textarea
                id="project"
                rows={3}
                placeholder="Describe your design, motion or interactive interface brief..."
                value={formState.project}
                onChange={(e) => setFormState({ ...formState, project: e.target.value })}
                className="w-full bg-zinc-900/30 hover:bg-zinc-900/50 border border-white/5 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all duration-200 resize-none"
              />
            </div>

            {/* Tactile Pill Button with AA Contrast & scale down feed-back */}
            <button
              type="submit"
              disabled={isSubmitted}
              className="w-full group relative inline-flex items-center justify-center gap-2 rounded-full bg-zinc-100 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-mono text-xs font-bold py-3.5 px-6 hover:bg-zinc-200 transition-colors shadow-md active:scale-[0.97] duration-150 cursor-pointer"
            >
              {isSubmitted ? (
                <>
                  Brief Transmitted Successfully
                  <PaperPlaneTilt className="w-4 h-4 animate-bounce text-zinc-800" />
                </>
              ) : (
                <>
                  Connect with Satori
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>
        </InView>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-zinc-900/80 bg-[#09090b] py-12 text-zinc-500">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
            <span>© 2026 SATORI. ESTABLISHED TO MOVE.</span>
          </div>

          <div className="flex gap-4 text-xs font-mono">
            <a href="https://github.com" className="hover:text-zinc-300 transition-colors">GITHUB</a>
            <span className="text-zinc-800">//</span>
            <a href="https://twitter.com" className="hover:text-zinc-300 transition-colors">TWITTER</a>
            <span className="text-zinc-800">//</span>
            <a href="https://figma.com" className="hover:text-zinc-300 transition-colors">FIGMA</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
