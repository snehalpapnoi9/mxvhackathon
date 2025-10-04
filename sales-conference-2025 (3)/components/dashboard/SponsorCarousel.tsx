import React from 'react';

// Using simple text placeholders as per original file, but can be replaced with <img> tags for actual logos.
const SponsorLogo: React.FC<{ name: string }> = ({ name }) => (
  <div className="h-12 flex-1 max-w-[120px] flex items-center justify-center bg-gray-100 rounded-md p-2">
    <span className="text-sm font-semibold text-gray-500 tracking-wider whitespace-nowrap">{name}</span>
  </div>
);

const SponsorCarousel: React.FC = () => {
    return (
        // Reduced padding, removed flex-col and title to make it a compact strip.
        <div className="bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-200 h-full flex items-center">
            <div className="w-full flex items-center justify-around gap-4">
                <SponsorLogo name="Infosys" />
                <SponsorLogo name="TCS" />
                <SponsorLogo name="Wipro" />
                <SponsorLogo name="Reliance" />
            </div>
        </div>
    );
};

export default SponsorCarousel;