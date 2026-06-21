import React from "react";
import { FaArrowRight } from "react-icons/fa";
import ServicesSection from "../../../components/servicessection/ServicesSection";
import WhyChooseUs from "../../../components/WhyChooseUs/WhyChooseUs";
import Hiw from "../../../components/howitwork/Hiw";
import Faqs from "../../../components/faqs/Faqs";
import CTASection from "../../../components/ctasection/CTASection";
import Footer from "../../../components/footer/Footer";
import { servicesPageContent } from "../../../constant/service";

const ServicesPage = () => {
  return (
    <div className="max-w-[1500px] mx-auto">
      <div className=" ml-6 pt-52 border-b border-gray-300">
        <h1 className="text-6xl">Our Services</h1>
        <h4 className="flex gap-4 items-center mt-3 mb-6 text-gray-400 tracking-wide">
          Home<FaArrowRight className="text-gray-400"></FaArrowRight>Services
        </h4>
      </div>
      <div className="px-32">
        <ServicesSection content={servicesPageContent} />
      </div>
      <div>
        <WhyChooseUs content={servicesPageContent.whyChooseUs} />
        <Hiw content={servicesPageContent.howItWorks} />
        <Faqs content={servicesPageContent.faqs} />
      </div>
      <div className="px-64">
        <CTASection content={servicesPageContent.ctaSection} />
      </div>
      <Footer />
    </div>
  );
};

export default ServicesPage;
