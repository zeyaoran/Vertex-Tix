import { FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";
import logo from "../assets/logo.png"
export default function Footer() {
  return (
    <footer className="bg-[#0b0b0f] text-gray-400 mt-10 border-t border-white/10">
      {/* CTA SECTION */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="relative overflow-hidden rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between bg-white/5 backdrop-blur-xl border border-white/10">
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-purple-600/30 blur-3xl rounded-full"></div>
          <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-pink-500/30 blur-3xl rounded-full"></div>

          <div className="relative z-10 max-w-lg">
            <h3 className="text-2xl font-bold text-white">Don’t Miss Your Favorite Idol Live!</h3>
            <p className="text-gray-300 mt-2">Get your tickets now and experience the concert vibes.</p>
          </div>

          <button className="relative z-10 mt-6 md:mt-0 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold hover:scale-105 transition">Explore Events</button>
        </div>
      </div>

      {/* FOOTER MAIN */}
      <div className="max-w-7xl mx-auto px-6 pb-10 grid md:grid-cols-4 gap-8">
        {/* BRAND */}
        <div className="flex items-center gap-3">
          <img src={logo} alt="logo" className="w-10 h-10 object-contain" />
          <div>
            <a href="/home" className="text-white font-bold text-lg hover:text-purple-400 transition">
              Vertex Tix
            </a>
            <p className="text-sm mt-2">Your ultimate destination for K-Pop concerts.</p>
          </div>
        </div>

        {/* COMPANY */}
        <div>
          <h3 className="text-white font-semibold mb-2">Company</h3>
          <ul className="space-y-1 text-sm">
            <li className="hover:text-white cursor-pointer">About Us</li>
            <li className="hover:text-white cursor-pointer">Careers</li>
            <li className="hover:text-white cursor-pointer">Blog</li>
          </ul>
        </div>

        {/* HELP */}
        <div>
          <h3 className="text-white font-semibold mb-2">Help</h3>
          <ul className="space-y-1 text-sm">
            <li className="hover:text-white cursor-pointer">FAQs</li>
            <li className="hover:text-white cursor-pointer">Terms & Conditions</li>
            <li className="hover:text-white cursor-pointer">Support</li>
          </ul>
        </div>

        {/* SOCIAL */}
        <div>
          <h3 className="text-white font-semibold mb-2">Follow</h3>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-pink-500 hover:scale-110 transition">
              <FaInstagram />
            </a>

            <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-sky-500 hover:scale-110 transition">
              <FaTwitter />
            </a>

            <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-red-500 hover:scale-110 transition">
              <FaYoutube />
            </a>
          </div>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="text-center text-xs text-gray-500 pb-6">© 2026 Vertex Tix. All rights reserved.</div>
    </footer>
  );
}
