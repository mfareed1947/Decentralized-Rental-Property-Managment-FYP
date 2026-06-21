import { React, useState } from "react";
import faqsimage from "../faqsimage/faqsimage.jpg";

const Faqs = ({ content }) => {
  const faqs = content;
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };
  return (
    <div className="bg-[#F0F0EE] py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start lg:items-center">
          {/* Left Side - Image */}
          <div className="order-2 lg:order-1 lg:block hidden">
            <img
              src={faqsimage}
              alt="Modern living room with neutral tones"
              className="w-full h-auto object-cover rounded-lg shadow-lg"
            />
          </div>

          {/* Right Side - FAQ */}
          <div className="order-1 lg:order-2">
            <p className="text-xs sm:text-sm tracking-widest text-gray-600 mb-3">
              FAQS
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8">
              Frequently Asked Questions
            </h2>

            <div className="space-y-4">
              {faqs?.map((faq, index) => (
                <div key={index} className="border-b border-gray-300 pb-4">
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex justify-between items-center text-left group"
                  >
                    <span className="text-lg sm:text-base md:text-lg font-medium pr-4">
                      {faq.question}
                    </span>
                    <span
                      className={`text-2xl sm:text-xl md:text-2xl text-gray-600 flex-shrink-0 transition-transform duration-300 ${
                        openIndex === index ? "rotate-180" : "rotate-0"
                      }`}
                    >
                      {openIndex === index ? "−" : "+"}
                    </span>
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      openIndex === index ? "max-h-96 mt-3" : "max-h-0"
                    }`}
                  >
                    <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Faqs;
