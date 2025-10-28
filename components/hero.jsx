"use client";
import Link from "next/link";
import React, { useEffect, useRef } from "react";
import { Button } from "./ui/button";
import Image from "next/image";

const HeroSection = () => {

  const imageRef = useRef(null);


  useEffect(() => {
    const imageElement = imageRef.current;
    if (!imageElement) return;


    const handleScroll=() =>{

      const scrollPosition = window.scrollY;
      const scrollThreshold =100;

      if(scrollPosition>scrollThreshold){
        imageElement.classList.add("scrolled");
      }
      else{
        imageElement.classList.remove("scrolled");
      }
    };

  
    window.addEventListener("scroll",handleScroll)
    
    return () => window.removeEventListener("scroll",handleScroll);
  },[]);


  return (
    <div className="pt-8 md:pt-9 lg:pt-10 pb-20 px-4">
        <div className="container mx-auto text-center">
            <h1 className="text-5xl md:text-8xl lg:text-[100px] pb-6 gradient-title">
              Intelligent Finance Management 
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-3xl mx-auto">
              Experience the potential of our AI-driven finance management platform,
              designed for seamless real-time transaction tracking, analyzing
              spending patterns, and receiving actionable insights to make smarter
              financial decisions.
            </p>
            <div className="flex justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="px-7 border border-black text-black rounded-lg bg-transparent hover:bg-black hover:text-white transition">
                Get Started
                </Button>
              </Link>
            </div>
        </div>
        <div className="hero-image-wrapper">
            <div ref={imageRef} className="hero-image">
                <Image 
                src="/finpilot banner2.png" 
                width={1280} 
                height={720} 
                alt="Dashboard Preview"
                className="rounded-lg shadow-2xl border mx-auto"
                priority
                />
            </div>
        </div>
    </div>
  );
};

export default HeroSection;
