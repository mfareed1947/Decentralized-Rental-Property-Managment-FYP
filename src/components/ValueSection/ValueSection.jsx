import React from "react";
import { BiHeart } from "react-icons/bi";
import { Heart, Users, Settings, TrendingUp, Lock, User } from "lucide-react";

const ValueSection = () => {
  const values = [
    {
      icon: Heart,
      title: "Passion",
      description:
        "We are passionate about building decentralized systems that simplify property rentals and empower users through technology.",
    },
    {
      icon: Users,
      title: "Community",
      description:
        "We foster a trusted ecosystem where tenants, property owners, and investors interact transparently without intermediaries.",
    },
    {
      icon: Settings,
      title: "Commitment",
      description:
        "We are committed to delivering secure, reliable, and automated rental experiences powered by smart contracts.",
    },
    {
      icon: TrendingUp,
      title: "Growth",
      description:
        "We continuously evolve our platform by adopting new Web3 innovations to scale globally and sustainably.",
    },
    {
      icon: Lock,
      title: "Honesty",
      description:
        "Blockchain ensures honesty by design, providing immutable records and verifiable transactions for all users.",
    },
    {
      icon: User,
      title: "Team Work",
      description:
        "Our multidisciplinary team collaborates across blockchain, real estate, and security to deliver real-world solutions.",
    },
  ];

  return (
    <div className="bg-white py-16">
      <div className="">
        {/* Header */}
        <div className="mb-12">
          <p className="text-md tracking-widest text-gray-600 mb-3">
            OUR VALUES
          </p>
          <h2 className="text-xl md:text-5xl lg:text-6xl leading-tight">
            Maximizing Value, Exceeding Expectations
          </h2>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <div
                key={index}
                className="bg-[#F0F0EE] p-8 border-r border-b border-gray-200"
              >
                {/* Icon */}
                <div className="w-12 h-12 bg-amber-900 rounded-full flex items-center justify-center mb-20">
                  <Icon className="w-6 h-6 text-white" strokeWidth={1.5} />
                </div>

                {/* Title */}
                <h3 className="text-3xl mb-4">{value.title}</h3>

                {/* Description */}
                <p className="text-gray-600 text-lg leading-relaxed">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ValueSection;
