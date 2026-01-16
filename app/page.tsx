'use client';

import Image from 'next/image';
import { useState } from 'react';

export default function Home() {
  const [isHovering, setIsHovering] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-yellow-50 to-yellow-100 overflow-hidden relative">
      {/* Animated Blob Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Blob 1 - Large Yellow */}
        <div
          className="absolute w-96 h-96 blob rounded-full"
          style={{
            background: 'radial-gradient(circle at 30% 30%, #fcd34d, #fbbf24)',
            top: '-10%',
            right: '-5%',
          }}
        />

        {/* Blob 2 - Medium White */}
        <div
          className="absolute w-80 h-80 blob-2 rounded-full"
          style={{
            background: 'radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.3))',
            bottom: '5%',
            left: '-10%',
          }}
        />

        {/* Blob 3 - Medium Yellow */}
        <div
          className="absolute w-72 h-72 blob-3 rounded-full"
          style={{
            background: 'radial-gradient(circle at 50% 50%, #fbbf24, #f59e0b)',
            top: '40%',
            left: '-5%',
          }}
        />

        {/* Blob 4 - Small Blue */}
        <div
          className="absolute w-64 h-64 blob-4 rounded-full"
          style={{
            background: 'radial-gradient(circle at 60% 60%, rgba(59, 130, 246, 0.6), rgba(147, 197, 253, 0.3))',
            bottom: '20%',
            right: '10%',
          }}
        />

        {/* Blob 5 - Large Purple */}
        <div
          className="absolute w-80 h-80 blob-5 rounded-full"
          style={{
            background: 'radial-gradient(circle at 70% 70%, rgba(147, 51, 234, 0.5), rgba(196, 181, 253, 0.2))',
            top: '60%',
            right: '-10%',
          }}
        />
      </div>

      {/* Content Container */}
      <div className="relative z-10">
        {/* Navigation Bar */}
        <nav className="flex items-center justify-between px-6 md:px-12 py-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 relative">
              <Image
                src="/skillflow-icon.png"
                alt="Skill Flow"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Skill<span className="text-yellow-500">Flow</span>
            </h1>
          </div>

          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden md:flex gap-8">
              <a
                href="#features"
                className="text-gray-700 hover:text-yellow-600 transition font-medium"
              >
                Features
              </a>
              <a
                href="#about"
                className="text-gray-700 hover:text-yellow-600 transition font-medium"
              >
                About
              </a>
            </div>
            <a
              href="/auth/login"
              className="text-gray-700 hover:text-yellow-600 transition font-medium"
            >
              Login
            </a>
            <a
              href="/auth/register"
              className="px-5 py-2 bg-yellow-400 text-gray-900 font-bold rounded-full hover:bg-yellow-500 transition"
            >
              Sign Up
            </a>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="container mx-auto px-6 md:px-12 py-12 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6 md:space-y-8">
              <div>
                <h2 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight mb-4">
                  Master Your
                  <br />
                  <span className="text-gradient">Skills Today</span>
                </h2>
                <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
                  Unlock your potential with our interactive learning platform. 
                  Learn at your own pace, practice with real-world challenges, 
                  and grow every single day.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <a href="/auth/register">
                  <button
                    className={`px-8 py-4 bg-yellow-400 text-gray-900 font-bold rounded-full transition transform duration-300 ${
                      isHovering ? 'scale-105 shadow-lg' : ''
                    } hover:bg-yellow-500 hover:shadow-xl active:scale-95 w-full`}
                    onMouseEnter={() => setIsHovering(true)}
                    onMouseLeave={() => setIsHovering(false)}
                  >
                    Get Started Now
                  </button>
                </a>
                <a href="#about">
                  <button className="px-8 py-4 border-2 border-gray-900 text-gray-900 font-bold rounded-full hover:bg-gray-900 hover:text-white transition duration-300 w-full">
                    Learn More
                  </button>
                </a>
              </div>

              {/* Features List */}
              <div className="space-y-3 pt-8">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">✓</span>
                  </div>
                  <span className="text-gray-700 font-medium">Interactive Learning</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">✓</span>
                  </div>
                  <span className="text-gray-700 font-medium">Real-world Projects</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">✓</span>
                  </div>
                  <span className="text-gray-700 font-medium">Community Support</span>
                </div>
              </div>
            </div>

            {/* Right Image */}
            <div className="relative h-full min-h-96 md:min-h-full flex items-center justify-center">
              <div className="float relative w-full h-96 md:h-auto aspect-square max-w-md">
                <Image
                  src="/person.png"
                  alt="Person Illustration"
                  fill
                  className="object-contain drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="container mx-auto px-6 md:px-12 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-white bg-opacity-40 backdrop-blur-sm rounded-2xl p-6 text-center hover:bg-opacity-60 transition">
              <p className="text-3xl md:text-4xl font-bold text-yellow-600">10K+</p>
              <p className="text-gray-700 font-medium mt-2">Students</p>
            </div>
            <div className="bg-white bg-opacity-40 backdrop-blur-sm rounded-2xl p-6 text-center hover:bg-opacity-60 transition">
              <p className="text-3xl md:text-4xl font-bold text-yellow-600">500+</p>
              <p className="text-gray-700 font-medium mt-2">Courses</p>
            </div>
            <div className="bg-white bg-opacity-40 backdrop-blur-sm rounded-2xl p-6 text-center hover:bg-opacity-60 transition">
              <p className="text-3xl md:text-4xl font-bold text-yellow-600">95%</p>
              <p className="text-gray-700 font-medium mt-2">Success Rate</p>
            </div>
            <div className="bg-white bg-opacity-40 backdrop-blur-sm rounded-2xl p-6 text-center hover:bg-opacity-60 transition">
              <p className="text-3xl md:text-4xl font-bold text-yellow-600">24/7</p>
              <p className="text-gray-700 font-medium mt-2">Support</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="container mx-auto px-6 md:px-12 py-16">
          <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-3xl p-12 text-center shadow-2xl">
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Ready to Level Up?
            </h3>
            <p className="text-lg text-gray-800 mb-8 max-w-2xl mx-auto">
              Join thousands of learners who are transforming their skills and career with SkillFlow.
            </p>
            <a href="/auth/register">
              <button className="px-10 py-4 bg-gray-900 text-yellow-400 font-bold rounded-full hover:bg-gray-800 transition transform duration-300 hover:scale-105 text-lg">
                Start Learning Free
              </button>
            </a>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white bg-opacity-30 backdrop-blur-sm mt-16">
          <div className="container mx-auto px-6 md:px-12 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center gap-2 mb-4 md:mb-0">
                <div className="w-8 h-8 relative">
                  <Image
                    src="/skillflow-icon.png"
                    alt="Skill Flow"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-bold text-gray-900">SkillFlow</span>
              </div>
              <p className="text-gray-700 text-sm">
                © 2026 SkillFlow. All rights reserved. | Master Your Skills, Transform Your Future
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
