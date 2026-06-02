import React, { useState, useEffect } from "react";
import Hero from "../../../components/Hero";
import About from "../../../components/About";
import Statistics from "../../../components/Statistics";
import Services from "../../../components/Services";
import Properties from "../../../components/Properties";
import TrustedPartners from "../../../components/TrustedPartners/TrustedPartners";
import PropertyListings from "../../../components/PropertyListings/PropertyListings";
import HotProperty from "../../../components/hotproperty/HotProperty";
import PropertyCard from "../../../components/PropertyCard/PropertyCard";
import Faqs from "../../../components/faqs/Faqs";
import CTASection from "../../../components/ctasection/CTASection";
import Footer from "../../../components/footer/Footer";
import { homePageContent } from "../../../constant/home";
import { servicesPageContent } from "../../../constant/service";
import { api } from "../../../utils/api";

export const Home = () => {
  const [featuredProperties, setFeaturedProperties] = useState([]);

  useEffect(() => {
    api.get('/properties?limit=4&page=1')
      .then((data) => setFeaturedProperties(data.properties))
      .catch(() => {});
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section - Full Width */}
      <section className="w-full max-w-[1500px] mx-auto mt-28 lg:mt-52">
        <Hero content={homePageContent.heroSection} />
      </section>

      {/* About Section - Responsive Container */}
      <section className="w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <About content={homePageContent.aboutSection} />
        </div>
      </section>

      {/* Statistics Section - Responsive Container */}
      <section className="w-full py-8 sm:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Statistics content={homePageContent.stats} />
        </div>
      </section>

      {/* Trusted Partners Section - Responsive Container */}
      {/* <section className="w-full py-8 sm:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <TrustedPartners content={homePageContent.trustedPartners} />
        </div>
      </section> */}

      {/* Services Section - Full Width with Background */}
      <section className="w-full bg-[#683829] py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Services content={homePageContent.services} />
        </div>
      </section>

      {/* Properties Section - Responsive Container */}
      <section className="w-full py-8 sm:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Properties content={homePageContent.properties} />
        </div>
      </section>

      {/* Property Listings - Full Width with Background */}
      <section className="w-full bg-[#f7f6f3] py-12 sm:py-16 lg:py-20">
        <div className="">
          <PropertyListings totalItems={4} properties={featuredProperties} />
        </div>
      </section>

      {/* Hot Property Section - Responsive Container */}
      <section className="w-full py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
        <HotProperty content={homePageContent.hotProperty} />
      </section>

      {/* Property Card Section - Responsive Container */}
      <section className="w-full py-8 sm:py-12 lg:py-16">
        <div className="">
          <PropertyCard content={homePageContent.testimonial} />
        </div>
      </section>

      {/* FAQs Section - Responsive Container */}
      <section className="w-full py-8 sm:py-12 lg:py-16">
        <div>
          <Faqs content={servicesPageContent.faqs} />
        </div>
      </section>

      {/* CTA Section - Full Width */}
      <section className="w-full px-7">
        <CTASection content={homePageContent.ctaSection} />
      </section>

      {/* Footer - Full Width */}
      <footer className="w-full">
        <Footer />
      </footer>
    </div>
  );
};

export default Home;
