import { useState } from "react";
import quickReconLogo from "../assets/quickReconLogo.png";
import Modal from "./Modal";
import brokerSampleUrl from "../assets/broker_trades_example.csv?url";
import internalSampleUrl from "../assets/internal_trades_example.csv?url";

interface HeaderProps {
  onHome?: () => void;
}

type ModalType = 'about' | 'privacy' | 'feedback' | null;

export default function Header({ onHome }: HeaderProps) {
  const [openModal, setOpenModal] = useState<ModalType>(null);

  const aboutContent = (
    <>
      <p className="font-semibold text-gray-900">Built for fast trade reconciliation when you need it done now.</p>
      <ul className="list-disc list-inside space-y-1 text-gray-800">
        <p>Upload your broker statements and internal records, match up the columns, and let QuickRecon handle the rest.</p>
        <p>It automatically converts dates, standardizes buy/sell labels, and compares quantities and prices.</p>
        <p>See mismatches immediately. Export the breaks or download a full comparison report.</p>
      </ul>
      <p className="text-gray-700">No servers, everything happens instantly in your browser.</p>
    </>
  );

  const privacyContent = (
    <>
      <p className="font-semibold text-gray-900">Your data stays on your computer.</p>
      <ul className="list-disc list-inside space-y-1 text-gray-800">
        <p>QuickRecon runs entirely in your browser. Nothing gets uploaded to a server. Nothing gets saved. Nothing gets sent anywhere.</p>
        <p>Close the tab or refresh the page, and everything disappears.</p>
        <p>Your trade files are yours alone.</p>
      </ul>
      <div className="mt-4 sm:mt-6">
        <p className="text-sm text-gray-700 mb-2">Want to test it quickly? Download sample CSVs:</p>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 text-sm">
          <a href={brokerSampleUrl} download="broker_trades_example.csv" className="text-green-700 hover:underline">
            Download Broker Sample
          </a>
          <a href={internalSampleUrl} download="internal_trades_example.csv" className="text-green-700 hover:underline">
            Download Internal Sample
          </a>
        </div>
      </div>
    </>
  );

  const feedbackContent = (
    <>
      <p className="font-semibold text-gray-900">This is the first version, and I need your help.</p>
      <p className="text-gray-700">I'm not a fund accountant. I built QuickRecon based on research and assumptions about how reconciliation actually works in the real world. That means I've probably missed things or made it harder than it needs to be in some places.</p>
      <p className="text-gray-700">If something feels off, if you wish it worked differently, or if there's a feature that would make your life easier, please tell me. Your feedback is how this tool gets better and more aligned to what you actually need day to day.</p>
      <p className="text-gray-700">Reach out on LinkedIn:</p>
      <a
        href="https://www.linkedin.com/in/shanedelmoiramantua"
        target="_blank"
        className="text-green-700 font-semibold hover:underline"
      >
        www.linkedin.com/in/shanedelmoiramantua
      </a>
    </>
  );

  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 relative z-20">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <button
          onClick={onHome}
          className="cursor-pointer hover:opacity-80 transition-opacity"
        >
          <img src={quickReconLogo} alt="QuickRecon" className="h-8 sm:h-10 md:h-12" />
        </button>
        <nav className="flex gap-3 sm:gap-4 md:gap-6">
          <button onClick={() => setOpenModal('about')} className="text-sm sm:text-base text-gray-600 hover:text-green-500 cursor-pointer">
            About
          </button>
          <button onClick={() => setOpenModal('privacy')} className="text-sm sm:text-base text-gray-600 hover:text-green-500 cursor-pointer">
            Privacy
          </button>
          <button onClick={() => setOpenModal('feedback')} className="text-sm sm:text-base text-gray-600 hover:text-green-500 cursor-pointer">
            Feedback
          </button>
        </nav>
      </div>

      <Modal
        title={openModal === 'about' ? 'About QuickRecon' : openModal === 'privacy' ? 'Privacy' : 'Feedback'}
        isOpen={openModal !== null}
        onClose={() => setOpenModal(null)}
      >
        {openModal === 'about' && aboutContent}
        {openModal === 'privacy' && privacyContent}
        {openModal === 'feedback' && feedbackContent}
      </Modal>
    </header>
  );
}