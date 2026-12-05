import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, ShieldCheck, Heart, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[#172033] text-[#E2E9F3] border-t border-[#232F48] pt-14 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[#2B4571]">
          {/* Col 1: Brand & Philosophy */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#C9A227] flex items-center justify-center text-[#172033] shadow-md">
                <BookOpen className="w-5 h-5 stroke-[2.4]" />
              </div>
              <span className="font-serif font-bold text-2xl tracking-tight text-[#FFFDF9]">
                LIBRARIA
              </span>
            </div>
            <p className="text-sm text-[#9BB5D7] leading-relaxed font-normal">
              A curated digital sanctuary preserving classic works, contemporary discoveries, and the timeless joy of reading.
            </p>
            <div className="text-xs text-[#C9A227] italic font-serif">
              "A room without books is like a body without a soul." — Cicero
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="font-serif text-base font-bold text-[#FFFDF9] mb-4 tracking-wide">
              Library Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-[#9BB5D7] hover:text-[#C9A227] transition-colors">
                  Home Catalog
                </Link>
              </li>
              <li>
                <Link to="/books" className="text-[#9BB5D7] hover:text-[#C9A227] transition-colors">
                  Explore Books
                </Link>
              </li>
              <li>
                <Link to="/my-books" className="text-[#9BB5D7] hover:text-[#C9A227] transition-colors">
                  My Active Loans
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-[#9BB5D7] hover:text-[#C9A227] transition-colors">
                  Reader Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Lending Policy */}
          {/* <div>
            <h4 className="font-serif text-base font-bold text-[#FFFDF9] mb-4 tracking-wide">
              Lending Guidelines
            </h4>
            <ul className="space-y-2.5 text-sm text-[#9BB5D7]">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227]"></span>
                Standard Loan: 14 Days
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227]"></span>
                Late Return: ₹10 per Day
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227]"></span>
                Instant Digital Cataloging
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A227]"></span>
                1-Click Online Returns
              </li>
            </ul>
          </div> */}

          {/* Col 4: Contact & Hours */}
          <div>
            <h4 className="font-serif text-base font-bold text-[#FFFDF9] mb-4 tracking-wide">
              Library Desk
            </h4>
            <div className="space-y-3 text-sm text-[#9BB5D7]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9A227] mt-0.5 shrink-0" />
                <span>Central Campus Library, Reading Hall B</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>desk@libraria.edu</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>+91 (0) 800-LIBRARIA</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#9BB5D7] gap-4">
          <p>© {new Date().getFullYear()} Libraria Management System. Final Project Demonstration Edition.</p>
          <div className="flex items-center gap-2">
            <span>Built with MERN Stack</span>
            <span>•</span>
            <span className="text-[#C9A227]">Role-Based Access Control</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
