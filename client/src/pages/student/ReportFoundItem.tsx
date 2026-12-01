import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import FoundItemForm from '../../components/found-items/FoundItemForm';

export default function ReportFoundItem() {
  return (
    <div className="min-h-screen bg-[#f5faf7]/85 dark:bg-[#0D0E12]/85 text-gray-800 dark:text-gray-100 flex flex-col justify-between relative z-10 transition-colors">
      <div>
        <Navbar />
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="mb-6">
            <Link
              to="/found-items"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:text-emerald-950 dark:hover:text-emerald-300 transition"
            >
              <ArrowLeft size={15} /> Back to Found Items
            </Link>
          </div>
          <FoundItemForm />
        </main>
      </div>
      <Footer />
    </div>
  );
}

