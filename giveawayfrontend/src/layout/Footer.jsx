
import React from 'react';

function Footer() {
    return (
        <footer className="w-full mt-6 bg-[#0b0a1a] text-slate-300 border-t border-purple-900/40">

            {/* Main Footer */}
            <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-12 pt-16 pb-12">

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-10">

                    {/* Brand Section */}
                    <div className="flex flex-col gap-5 lg:col-span-1">

                        <div className="flex flex-col">
                            <h2 className="text-2xl font-extrabold tracking-wide text-purple-300">
                                VELoop
                            </h2>
                            <span className="text-sm tracking-[0.3em] text-slate-400 pl-1">
                                REWARDS
                            </span>
                        </div>

                        <p className="text-sm text-slate-400 leading-7 max-w-xs">
                            Discover exciting giveaways, participate in rewarding
                            opportunities, and get a chance to win something amazing.
                        </p>

                        <p className="text-sm font-medium text-purple-300">
                            Your participation. Your rewards.
                        </p>

                    </div>


                    {/* Quick Links */}
                    <div className="flex flex-col gap-5">

                        <h3 className="text-medium md:text-lg font-bold text-white">
                            Quick Links
                        </h3>

                        <div className="flex flex-col gap-3 md:gap-4 text-sm text-slate-400">
                            <a href="/" className="hover:text-purple-300 transition-colors">
                                Home
                            </a>

                            <a href="/giveaway" className="hover:text-purple-300 transition-colors">
                                Giveaways
                            </a>

                            <a href="#" className="hover:text-purple-300 transition-colors">
                                How It Works
                            </a>

                            <a href="#" className="hover:text-purple-300 transition-colors">
                                About Us
                            </a>
                        </div>

                    </div>


                    {/* Information */}
                    <div className="flex flex-col gap-5">

                        <h3 className="text-medium md:text-lg font-bold text-white">
                            Information
                        </h3>

                        <div className="flex flex-col gap-3 md:gap-4 text-sm text-slate-400">
                            <a href="#" className="hover:text-purple-300 transition-colors">
                                Terms & Conditions
                            </a>

                            <a href="#" className="hover:text-purple-300 transition-colors">
                                Privacy Policy
                            </a>

                            <a href="#" className="hover:text-purple-300 transition-colors">
                                FAQs
                            </a>

                            <a href="#" className="hover:text-purple-300 transition-colors">
                                Contact Support
                            </a>
                        </div>

                    </div>


                    {/* Contact / Social Section */}
                    <div className="flex flex-col gap-5">

                        <h3 className="text-medium md:text-lg font-bold text-white">
                            Stay Connected
                        </h3>

                        <p className="text-sm text-slate-400 leading-7">
                            Stay updated with the latest giveaways and exciting
                            reward opportunities.
                        </p>

                        <div className="flex items-center gap-3 mt-1">

                            <a
                                href="#"
                                aria-label="Instagram"
                                className="w-10 h-10 rounded-full border border-purple-800/60 flex items-center justify-center text-purple-300 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all"
                            >
                                <i className="fa-brands fa-instagram"></i>
                            </a>

                            <a
                                href="#"
                                aria-label="Facebook"
                                className="w-10 h-10 rounded-full border border-purple-800/60 flex items-center justify-center text-purple-300 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all"
                            >
                                <i className="fa-brands fa-facebook-f"></i>
                            </a>

                            <a
                                href="#"
                                aria-label="X"
                                className="w-10 h-10 rounded-full border border-purple-800/60 flex items-center justify-center text-purple-300 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all"
                            >
                                <i className="fa-brands fa-x-twitter"></i>
                            </a>

                        </div>

                    </div>

                </div>


                {/* Decorative Divider */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-700/60 to-transparent my-12"></div>


                {/* Bottom Footer */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">

                    <p className="text-sm text-slate-500">
                        © {new Date().getFullYear()} VELoop Rewards. All rights reserved.
                    </p>

                    <p className="text-sm text-slate-500">
                        Made for rewarding experiences.
                    </p>

                </div>

            </div>

        </footer>
    );
}

export default Footer;
