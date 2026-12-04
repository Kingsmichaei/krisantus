"""Initial site content.

Only facts that are verifiable from the supplied project and images are stated here: the
business name, its location (Surulere, Lagos) and the kinds of work shown in the supplied photos.
There are deliberately NO prices, turnaround times, years in business, awards or testimonials.
The owner can edit everything from the admin dashboard.
"""

from typing import Any

BUSINESS_NAME = "KRISANTUS Special Collections"
TAGLINE = "Printing, branding & customisation in Surulere, Lagos"
WHATSAPP_DEFAULT_MESSAGE = "Hello KRISANTUS Special Collections, I would like to make an enquiry."
SITE_DESCRIPTION = (
    "KRISANTUS Special Collections is a printing, branding and customisation business in "
    "Surulere, Lagos. We customize jerseys, brand polo shirts, tracksuits, caps, "
    "roll-up banners, banners, flyers, posters and event programmes."
)
QUOTE = "Contact us for a quote"

CATEGORIES: list[dict[str, Any]] = [
    {
        "slug": "custom-apparel",
        "name": "Custom Apparel",
        "sort_order": 10,
        "description": "Jerseys, polo shirts, tracksuits and caps customised with your names, numbers, colours and logos.",
    },
    {
        "slug": "print-display",
        "name": "Print & Display",
        "sort_order": 20,
        "description": "Roll-up banners, posters and flyers that get your message seen.",
    },
    {
        "slug": "event-stationery",
        "name": "Event Stationery",
        "sort_order": 30,
        "description": "Printed programmes and stationery for weddings and other events.",
    },
]

SERVICES: list[dict[str, Any]] = [
    {
        "slug": "custom-jerseys",
        "category": "custom-apparel",
        "sort_order": 10,
        "is_featured": True,
        "name": "Custom Jerseys & Sportswear",
        "summary": "Team jerseys with your own name, number, colours and sleeve design.",
        "image_path": "/images/services/football-jersey.webp",
        "image_alt": "Black custom football jersey with gold and white sleeve stripes and customisable name and number",
        "description": (
            "A good jersey makes a team look like a team. We produce custom jerseys for football, "
            "basketball and other sports, as well as for school houses, church groups, community "
            "events and company teams in Surulere and across Lagos.\n\n"
            "Choose the colours, the sleeve and trim details, and the name and number layout. If "
            "you already have a design or a reference photo, send it with your enquiry and we will "
            "tell you what is possible. If you are starting from scratch, describe the look you "
            "want and we will help you shape it.\n\n"
            "Tell us how many players, the sizes you need and when you need the jerseys, and we "
            "will confirm details and a quote with you."
        ),
        "features": [
            "Custom names and numbers",
            "Choice of colours and sleeve trim",
            "Team and club badges or logos",
            "Football, basketball and other sports styles",
            "Sizes for the whole team",
        ],
        "meta_title": "Custom Jerseys in Surulere, Lagos | KRISANTUS",
        "meta_description": "Custom football and basketball jerseys with your names, numbers and colours. Based in Surulere, Lagos. Send an enquiry for a quote.",
    },
    {
        "slug": "branded-polo-shirts",
        "category": "custom-apparel",
        "sort_order": 20,
        "is_featured": True,
        "name": "Branded Polo Shirts",
        "summary": "Polo shirts in a wide choice of colours, branded with your logo or name.",
        "image_path": "/images/services/polo-shirts.webp",
        "image_alt": "Folded polo shirts in a range of colours",
        "description": (
            "Polo shirts are the everyday uniform of businesses, schools, churches, events and "
            "organisations. We supply polo shirts in many colours and customise them with your "
            "logo, company name or event details so your whole team looks consistent.\n\n"
            "Branded polos work well for staff uniforms, corporate events, ushers and volunteers, "
            "alumni groups and launches. Send us your logo and tell us the colour you have in mind.\n\n"
            "Share your quantity, sizes and deadline when you enquire and we will confirm the "
            "details and a quote."
        ),
        "features": [
            "Wide range of colours",
            "Your logo or text on the chest or sleeve",
            "Suitable for staff, events and groups",
            "Mixed sizes in one order",
        ],
        "meta_title": "Branded Polo Shirts in Lagos | KRISANTUS Surulere",
        "meta_description": "Custom branded polo shirts for businesses, schools and events in Lagos. Add your logo or name. Enquire from Surulere for a quote.",
    },
    {
        "slug": "tracksuits-team-wear",
        "category": "custom-apparel",
        "sort_order": 30,
        "is_featured": False,
        "name": "Tracksuits & Team Wear",
        "summary": "Matching tracksuits and team wear for clubs, schools and organisations.",
        "image_path": "/images/services/tracksuit.webp",
        "image_alt": "Grey zip-up tracksuit with navy side panels",
        "description": (
            "Matching tracksuits give a club, school team or organisation a smart, unified look "
            "at training, on match days and at events.\n\n"
            "Tell us the style you like, the colours and whether you want names, numbers or a "
            "logo added. We will advise on what can be customised and confirm the details with you.\n\n"
            "Send your enquiry with the number of people and sizes, and we will come back to you "
            "with a quote."
        ),
        "features": [
            "Matching jacket and trousers",
            "Colour-block panel styles",
            "Names, numbers or logos",
            "Suitable for clubs, schools and groups",
        ],
        "meta_title": "Custom Tracksuits & Team Wear Lagos | KRISANTUS",
        "meta_description": "Matching custom tracksuits and team wear for clubs, schools and organisations in Lagos. Enquire from Surulere for a quote.",
    },
    {
        "slug": "custom-caps",
        "category": "custom-apparel",
        "sort_order": 40,
        "is_featured": False,
        "name": "Custom Caps",
        "summary": "Snapback and trucker-style caps in many colour combinations, with your branding.",
        "image_path": "/images/services/snapback-caps.webp",
        "image_alt": "Nine snapback caps in assorted colour combinations",
        "description": (
            "Caps are a simple way to get your brand, event or group name seen. We offer "
            "snapback and trucker-style caps in many colour combinations, including two-tone "
            "and mesh-back designs.\n\n"
            "They suit promotional giveaways, staff and crew wear, events, churches, schools and "
            "fan merchandise. Tell us the colour combination and what you want on the front.\n\n"
            "Send your enquiry with the quantity you need and we will confirm the details and a quote."
        ),
        "features": [
            "Snapback and mesh-back styles",
            "Many colour combinations",
            "Your logo or text on the front",
            "Good for events and promotions",
        ],
        "meta_title": "Custom Caps in Surulere, Lagos | KRISANTUS",
        "meta_description": "Custom snapback and trucker caps with your logo or message. Order from KRISANTUS in Surulere, Lagos. Enquire for a quote.",
    },
    {
        "slug": "roll-up-banners",
        "category": "print-display",
        "sort_order": 50,
        "is_featured": True,
        "name": "Roll-up Banners & Display Stands",
        "summary": "Portable roll-up banners that set up quickly for shops, events and exhibitions.",
        "image_path": "/images/services/rollup-banner-red.webp",
        "image_alt": "Red roll-up banner on an aluminium stand",
        "description": (
            "A roll-up banner is one of the most practical ways to advertise at a shop "
            "entrance, an exhibition, a conference or a church event. The printed banner rolls "
            "into its base for easy carrying and stands up in moments.\n\n"
            "We print roll-up banners with your branding, offers or event message. Send your logo "
            "and text, or describe what you want to say, and we will help you with the layout.\n\n"
            "Tell us the size you prefer and when you need it, and we will confirm the details and a quote."
        ),
        "features": [
            "Printed to your design",
            "Portable stand with carry base",
            "Standard roll-up sizes",
            "Ideal for shops, events and exhibitions",
        ],
        "meta_title": "Roll-up Banner Printing in Surulere, Lagos | KRISANTUS",
        "meta_description": "Roll-up banners and display stands printed with your branding. Based in Surulere, Lagos. Send an enquiry for a quote.",
    },
    {
        "slug": "posters-flyers",
        "category": "print-display",
        "sort_order": 60,
        "is_featured": False,
        "name": "Posters, Flyers & Awareness Prints",
        "summary": "Designed and printed posters and flyers for businesses, schools and campaigns.",
        "image_path": "/images/services/fire-safety-poster.webp",
        "image_alt": "Designed fire safety awareness poster in red and green",
        "description": (
            "Clear, well-designed print gets your message across. We produce posters and flyers "
            "for business promotions, school and institutional notices, safety awareness "
            "campaigns and events.\n\n"
            "Send us your text, logo and any images, or tell us the message you need to deliver, "
            "and we will help turn it into a print-ready design with a strong hierarchy and readable text.\n\n"
            "Share the size, quantity and where it will be displayed and we will confirm details and a quote."
        ),
        "features": [
            "Poster and flyer design",
            "Print-ready artwork",
            "Awareness and notice boards",
            "Business promotions and events",
        ],
        "meta_title": "Poster & Flyer Printing in Surulere, Lagos | KRISANTUS",
        "meta_description": "Poster, flyer and awareness print design and printing in Surulere, Lagos. Send your message and get a quote.",
    },
    {
        "slug": "wedding-event-programmes",
        "category": "event-stationery",
        "sort_order": 70,
        "is_featured": True,
        "name": "Wedding & Event Programmes",
        "summary": "Beautifully designed order-of-service programmes and printed event stationery.",
        "image_path": "/images/services/wedding-programme.webp",
        "image_alt": "Wedding programme design with floral artwork and gold rings",
        "description": (
            "A wedding programme guides your guests through the day and becomes a keepsake. We "
            "design and print wedding and event programmes with your names, order of service, "
            "venue details and a thank-you message.\n\n"
            "Tell us the style you like, your colours and the details to include. We also design "
            "programmes for naming ceremonies, thanksgiving services, funerals and other events.\n\n"
            "Send your enquiry with the date of the event and the number of copies you need and "
            "we will confirm the details and a quote."
        ),
        "features": [
            "Custom programme design",
            "Your names, colours and photos",
            "Order of service layout",
            "Weddings, thanksgivings and other events",
        ],
        "meta_title": "Wedding Programme Design & Printing Lagos | KRISANTUS",
        "meta_description": "Custom wedding and event programme design and printing in Lagos. Based in Surulere. Send an enquiry for a quote.",
    },
]

SHOWCASE: list[dict[str, Any]] = [
    {
        "service": "custom-jerseys",
        "title": "Custom football jersey",
        "description": "Black and gold jersey with sleeve stripes and customisable name and number.",
        "image_path": "/images/services/football-jersey.webp",
        "image_alt": "Black custom football jersey with gold and white sleeve stripes and customisable name and number",
    },
    {
        "service": "custom-jerseys",
        "title": "Basketball-style jersey",
        "description": "Black jersey with red trim and name and number placeholders.",
        "image_path": "/images/services/basketball-jersey.webp",
        "image_alt": "Black basketball-style custom jersey with red trim, name and number placeholders",
    },
    {
        "service": "branded-polo-shirts",
        "title": "Polo shirts in many colours",
        "description": "Polo shirts ready for your logo or name.",
        "image_path": "/images/services/polo-shirts.webp",
        "image_alt": "Folded polo shirts in a range of colours",
    },
    {
        "service": "tracksuits-team-wear",
        "title": "Matching tracksuit",
        "description": "Zip-up jacket and trousers with contrast side panels.",
        "image_path": "/images/services/tracksuit.webp",
        "image_alt": "Grey zip-up tracksuit with navy side panels",
    },
    {
        "service": "custom-caps",
        "title": "Snapback and trucker caps",
        "description": "Two-tone and mesh-back caps in assorted colours.",
        "image_path": "/images/services/snapback-caps.webp",
        "image_alt": "Nine snapback caps in assorted colour combinations",
    },
    {
        "service": "roll-up-banners",
        "title": "Red roll-up banner",
        "description": "Roll-up banner on an aluminium stand.",
        "image_path": "/images/services/rollup-banner-red.webp",
        "image_alt": "Red roll-up banner on an aluminium stand",
    },
    {
        "service": "roll-up-banners",
        "title": "Roll-up banner stand",
        "description": "Blue printed roll-up banner beside its blank back panel.",
        "image_path": "/images/services/rollup-banner-stand.webp",
        "image_alt": "Blue roll-up banner on a silver stand beside a blank back panel",
    },
    {
        "service": "posters-flyers",
        "title": "Fire safety awareness poster",
        "description": "A designed awareness poster with clear numbered messages.",
        "image_path": "/images/services/fire-safety-poster.webp",
        "image_alt": "Designed fire safety awareness poster in red and green",
    },
    {
        "service": "wedding-event-programmes",
        "title": "Wedding programme",
        "description": "Floral wedding programme with an appreciation page.",
        "image_path": "/images/services/wedding-programme.webp",
        "image_alt": "Wedding programme design with floral artwork and gold rings",
    },
]

FAQS: list[dict[str, Any]] = [
    {
        "q": "How do I request a quote?",
        "a": "Send an enquiry through the form on this website or message us on WhatsApp. Tell us what you need, the quantity and when you need it, and we will get back to you with details and a quote.",
    },
    {
        "q": "Can I add my own name, number or logo?",
        "a": "Yes. Our jerseys, polo shirts, tracksuits and caps can be customised with names, numbers, logos and colours. Send your artwork or describe your idea and we will advise what is possible.",
    },
    {
        "q": "Do I need a finished design before I enquire?",
        "a": "No. You can send ready artwork, a reference photo or just a description of what you want, and we will talk it through with you.",
    },
    {
        "q": "What information helps you quote faster?",
        "a": "The item, quantity, sizes, colours, any text or logo to include and the date you need it by.",
    },
    {
        "q": "Where are you based?",
        "a": "KRISANTUS Special Collections is based in Surulere, Lagos, Nigeria. See the Contact page for location details.",
    },
    {
        "q": "How is pricing worked out?",
        "a": "Pricing depends on the item, quantity, artwork and materials. We do not list fixed prices, so please contact us for a quote.",
    },
    {
        "q": "Can you print banners, posters and flyers?",
        "a": "Yes. We produce roll-up banners, posters and flyers for businesses, schools, events and awareness campaigns.",
    },
    {
        "q": "Can you help with event programmes?",
        "a": "Yes. We design and print wedding and event programmes. Tell us the date, the style you like and the number of copies.",
    },
    {
        "q": "What should I send for a jersey order?",
        "a": "Tell us the number of players, sizes, colours, the names and numbers to print and any badge or logo.",
        "service": "custom-jerseys",
    },
    {
        "q": "What can I put on a roll-up banner?",
        "a": "Your logo, offers, contact details or event message. Send the content you have and we will help with the layout.",
        "service": "roll-up-banners",
    },
    {
        "q": "What should I include for a wedding programme?",
        "a": "Names, date, venue, order of service, any thank-you message and the photos or colours you prefer.",
        "service": "wedding-event-programmes",
    },
]
