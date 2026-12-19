'use client';
import { useState } from "react";
import {
  Search, X, HelpCircle, MessageCircle, UtensilsCrossed,
  Martini,
  Hotel,
  Coffee,
  Dumbbell,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/app/components/ui/accordion";
import { Button } from "@/app/components/ui/button";
import { RiWhatsappFill } from "react-icons/ri";
import NavBar from "../components/navbar/navbar";
import Link from "next/link";
import { SavingsCards } from "./components/benefits-card/benefits-card.component";
import Partners from "./components/partners/partners.component";
import SavingsCalculator from "./components/savings-calculator/savings-calculator.component";
import { PartnerType } from "../types/enums";
import {
  HeroEntrance,
  HeroItem,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "../components/motion/scroll-reveal";
import Footer from "../components/footer/footer";

const growingEveryMonth = [
  {
    name: "Restaurants",
    icon: UtensilsCrossed,
  },
  {
    name: "Bars & Clubs",
    icon: Martini,
  },
  {
    name: "Hotels",
    icon: Hotel,
  },
  {
    name: "Cafés",
    icon: Coffee,
  },
  {
    name: "Fitness",
    icon: Dumbbell,
  },
  {
    name: "Beauty",
    icon: Sparkles,
  },
  {
    name: "Experiences",
    icon: Ticket,
  },
];
const FAQ = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const faqData = [
    {
      category: "General",
      questions: [
        {
          question: "What is the BlacVolta Lifestyle Card?",
          answer: "The BlacVolta Lifestyle Card is a premium lifestyle and payments card designed for Africans and the diaspora. It gives you access to curated discounts, VIP experiences, and seamless payments across top events, restaurants, lounges, and lifestyle destinations."
        },
        {
          question: "How do I get the BlacVolta Card?",
          answer: "You can apply directly through the BlacVolta App (available on iOS & Android). Beyond that, you'll be able to walk into selected partner banks to apply in person."
        },
        {
          question: "Is it a credit card or a debit card?",
          answer: "The BlacVolta Card functions as a prepaid Visa-powered lifestyle card. You can load money onto it and use it for payments, while also enjoying exclusive lifestyle perks."
        }
      ]
    },
    {
      category: "Payments & Fees",
      questions: [
        {
          question: "How much does the BlacVolta Card cost?",
          answer: `The BlacVolta Card costs ${new Intl.NumberFormat("en-GH", {
            style: "currency",
            currency: "GHS",
          }).format(1000)
            }.
          You also earn ${new Intl.NumberFormat("en-GH", {
              style: "currency",
              currency: "GHS",
            }).format(200)
            } cashback for every successful referral when someone signs up through your referral link.`
        },
        {
          question: "Do I need a bank account to apply?",
          answer: "No, you don't. You can apply directly via the app, load your card through mobile money, bank transfer, or cash at partner bank branches."
        },
        {
          question: "Are there monthly or annual fees?",
          answer: "There's no monthly maintenance fee. However, certain premium services (like concierge upgrades or exclusive event access) may carry additional costs."
        }
      ]
    },
    {
      category: "Application & Onboarding",
      questions: [
        {
          question: "Who can apply for the BlacVolta Card?",
          answer: "The card is designed for Africans and the diaspora who value premium lifestyle experiences and want access to exclusive perks and VIP services."
        },
        {
          question: "What documents do I need to apply?",
          answer: "You can apply directly via the app without extensive documentation. The process is streamlined to get you started quickly with your lifestyle card."
        },
        {
          question: "How long does approval take?",
          answer: "Approval is typically instant through the BlacVolta App. Once approved, your card will be delivered to you for activation."
        }
      ]
    },
    {
      category: "Usage & Lifestyle Benefits",
      questions: [
        {
          question: "Where can I use the BlacVolta Card?",
          answer: "You can use it everywhere Visa is accepted globally, plus get special perks at partner restaurants, hotels, lounges, bars, gyms, and events across Ghana and Africa."
        },
        {
          question: "What kind of perks do I get?",
          answer: "Cardholders enjoy 15–20% discounts at premium lifestyle locations, free or priority tickets to exclusive events, skip-the-queue access at select venues, VIP table bookings, concierge services (travel, reservations, experiences), and welcome drinks and special offers at partner venues."
        },
        {
          question: "Does it work internationally?",
          answer: "Yes. The BlacVolta Card works anywhere Visa is accepted worldwide, but lifestyle perks are currently concentrated in Africa, starting with Ghana."
        }
      ]
    },
    {
      category: "Security & Support",
      questions: [
        {
          question: "What happens if I lose my BlacVolta Card?",
          answer: "You can immediately freeze or block your card through the BlacVolta App. A replacement card can be ordered and delivered."
        },
        {
          question: "Is my money safe on the BlacVolta Card?",
          answer: "Yes. The card is Visa-powered and issued in partnership with a regulated financial institution, ensuring your funds are secured under international payment standards."
        },
        {
          question: "How do I reach customer support?",
          answer: "You can contact us through the in-app chat support, email support@blacvolta.com, or call our 24/7 helpline."
        },
        {
          question: "How to delete my BlacVolta account?",
          answer: "If you would like to permanently delete your BlacVolta acccount, send an email to support@blacvolta.com using the email address associated wit your account. Subject: Delete My Account. Once we receive your request, we will verify that you are the account owner before processing the deletion. Simply deleting or uninstalling the BlacVolta app from your device does not deleted you account."
        },
        {
          question: "What will be deleted?",
          answer: "Once your request has been verified and processed, we delete your account and profile information, login credentials, saved preferences, linked account activities, events and RSVPs where we are not legally required to retain, and other personal information associated with your account. Certain information may need to be retained where require for legitimate legal, regulatory, security or operational purposes. This can include transaction and payment records, information required by law, fraud/security or dispute records, and anonymised or aggregrated analytics. Once the deletion process is completed, we confirm it with the user."
        }
      ]
    },
    {
      category: "Events & Experiences",
      questions: [
        {
          question: "Do I get VIP access at BlacVolta events?",
          answer: "Yes! Cardholders receive exclusive invites to BlacVolta-curated experiences and VIP access to partner events."
        },
        {
          question: "What kind of tickets are included?",
          answer: "You get free or priority tickets to exclusive events, including premium lifestyle experiences, cultural events, and networking opportunities."
        },
        {
          question: "How do I unlock skip-the-queue perks?",
          answer: "Simply present your BlacVolta Card at partner venues to enjoy skip-the-queue access and other VIP privileges."
        }
      ]
    },
  ];

  const filteredFAQ = faqData.map(category => ({
    ...category,
    questions: category.questions.filter(
      q =>
        q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        category.category.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  const totalFilteredCount = filteredFAQ.reduce(
    (sum, category) => sum + category.questions.length,
    0
  );

  const popularQuestions = [
    faqData[0].questions[0], // What is BlacVolta Card
    faqData[0].questions[1], // How to get card
    faqData[2].questions[0], // Where
    faqData[4].questions[0]  // Lost card
  ];

  return (
    <main>
      <NavBar />
      <div className="min-h-screen bg-transparent relative text-foreground dark relative overflow-x-clip">
        {/* Hero Section */}
        <div className="text-white relative z-10 overflow-hidden bg-gradient-to-b from-black/50 via-transparent to-transparent">
          <div className="container mx-auto px-4 py-16 lg:py-24 lg:pb-14 relative z-10">
            <div className="max-w-6xl mx-auto text-center">
              {/* <h1 className="text-3xl mt-10 md:mt-0 md:text-4xl lg:text-6xl font-bold mb-6 text-center text-white">
                Frequently Asked Questions
              </h1>
              <p className="text-[16px] md:text-xl text-white/80 mb-8">
                Find everything you need to know about your BlacVolta Lifestyle Card
              </p> */}
              <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-y-8 md:gap-x-8">
                {/*Benefits text*/}
                <HeroEntrance className="order-2 md:order-1 md:text-start px-4 md:px-0 flex flex-col items-start md:gap-y-4 lg:py-24 w-full" staggerDelay={0.1}>
                  <HeroItem variant="clipUp">
                    <h1 className="text-[32px] sm:text-[36px] md:text-[48px] font-bold text-white leading-[120%] md:leading-tight">More Experiences.</h1>
                  </HeroItem>
                  <HeroItem variant="clipUp">
                    <h1 className="text-[32px] sm:text-[36px] md:text-[48px] font-bold text-blacvolta-gold leading-[120%] md:leading-tight">More Saving</h1>
                  </HeroItem>
                  <HeroItem variant="clipUp">
                    <h1 className="text-[32px] sm:text-[36px] md:text-[48px] font-bold text-white leading-[120%] md:leading-tight mb-4 md:mb-0">All with one card. </h1>
                  </HeroItem>
                  <HeroItem variant="rise">
                    <p className="text-sm md:text-base mb-4 md:mb-0 text-white/80 md:max-w-[500px] text-start">The BV Card gives you exclusive access special discounts and VIP treatment at the best places across Ghana.</p>
                  </HeroItem>
                  <HeroItem variant="rise">
                    <Link href="/download" className="inline-block rounded-md w-fit px-10 py-3 text-base text-black bg-blacvolta-gold hover:bg-blacvolta-gold/90 transition-all duration-300">Get your card</Link>
                  </HeroItem>
                  <HeroItem variant="rise" className="flex flex-row items-center gap-3 mt-6">
                    <div className="flex -space-x-2.5">
                      <img
                        className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0a0a0a] object-cover"
                        src="/assets/images/members/member-1.jpg"
                        alt="Member"
                      />
                      <img
                        className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0a0a0a] object-cover"
                        src="/assets/images/members/member-2.jpg"
                        alt="Member"
                      />
                      <img
                        className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0a0a0a] object-cover"
                        src="/assets/images/members/member-3.jpg"
                        alt="Member"
                      />
                      <img
                        className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0a0a0a] object-cover"
                        src="/assets/images/members/member-4.jpg"
                        alt="Member"
                      />
                    </div>
                    <div className="text-sm font-normal text-white/80">
                      <div>100+ members</div>
                      <div className="text-gray-500"> and growing</div>
                    </div>
                  </HeroItem>
                </HeroEntrance>
                <HeroEntrance className="order-1 md:order-2 w-full" delayChildren={0.18}>
                  <HeroItem variant="zoom" duration={0.95} className="group flex justify-center items-center [perspective:1200px] w-full max-w-[600px] h-[200px] sm:h-[260px] md:h-[300px] mx-auto">
                    <div
                      className="relative w-full h-full animate-flip will-change-transform [transform-style:preserve-3d]"
                    >
                      <img
                        src='/assets/images/bvcardfront.png'
                        alt="BlacVolta Lifestyle Card"
                        className="object-cover h-full w-full absolute rounded-xl [backface-visibility:hidden] [-webkit-backface-visibility:hidden]"
                      />
                      <img
                        src='/assets/images/bvcardback.png'
                        alt="BlacVolta Lifestyle Card"
                        className="absolute w-full h-full rounded-xl object-cover [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]"
                      />
                    </div>
                  </HeroItem>
                </HeroEntrance>
              </div>
            </div>
          </div>
        </div>
        <div className="relative z-10 w-full">
          <SavingsCards />
        </div>

        <ScrollReveal variant="cinematic" className="relative z-10 mx-auto max-w-[1420px] px-5 sm:px-8 lg:px-14 mb-16">
          <div className="relative overflow-hidden rounded-md bg-[#131417] p-7 sm:p-10 md:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full blur-[90px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.025] via-transparent to-black/30"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 text-left">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-blacvolta-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-blacvolta-gold" />
                  <span>Updated This Month</span>
                </div>
                <h3 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-white leading-[1.15]">
                  Growing Every Month.
                  <span className="block mt-1 text-zinc-400 font-medium text-xl sm:text-2xl">
                    New partners, new benefits.
                  </span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400 max-w-sm">
                  More places to use your card every month — from dining and nightlife to stays, wellness, and live experiences.
                </p>
              </div>

              <StaggerGroup staggerDelay={0.06} className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {growingEveryMonth.map((item, idx) => {
                  const Icon = item.icon;
                  const isWide = idx === growingEveryMonth.length - 1;

                  return (
                    <StaggerItem
                      key={item.name}
                      variant="zoom"
                      className={isWide ? "col-span-2" : ""}
                    >
                      <div className="group h-full rounded-2xl bg-[#1B1C21] hover:bg-[#23252C] px-4 py-4 flex flex-col justify-between gap-4 transition-colors duration-200">
                        <div className="h-9 w-9 rounded-xl bg-blacvolta-gold/10 text-blacvolta-gold flex items-center justify-center group-hover:bg-blacvolta-gold group-hover:text-[#111214] transition-colors duration-200">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h4 className="text-sm font-medium text-white tracking-tight">
                          {item.name}
                        </h4>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>
          </div>
        </ScrollReveal>

        <Partners type={PartnerType.BV_CARD} />
        <SavingsCalculator />
        <ScrollReveal variant="clipUp" className="container mx-auto px-4 py-16 lg:py-24 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl mt-10 md:mt-0 md:text-4xl lg:text-6xl font-bold mb-6 text-center text-blacvolta-gold">
              Frequently Asked Questions
            </h1>
            <p className="text-[16px] md:text-xl text-white/80 mb-8">
              Find everything you need to know about your BlacVolta Lifestyle Card
            </p>
          </div>
        </ScrollReveal>
        {/* Search Section */}
        <div className="sticky top-16 lg:top-20 z-20 mx-auto max-w-4xl px-5 sm:px-8 -mt-4">
          <ScrollReveal variant="fadeOnly">
            <div className="flex items-center gap-3.5 bg-[#0e0e11]/90 backdrop-blur-xl px-4 sm:px-5 py-3.5 border-b border-white/25 focus-within:border-white transition-colors duration-200 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
              <Search className="h-4 w-4 sm:h-5 sm:w-5 text-zinc-400 shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search FAQs — fees, lost card, discounts..."
                aria-label="Search FAQs"
                className="w-full bg-transparent text-base sm:text-[17px] text-white placeholder:text-zinc-500 focus:outline-none"
              />
              {searchTerm && (
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-wider text-zinc-400 tabular-nums">
                    {totalFilteredCount}{" "}
                    {totalFilteredCount === 1 ? "match" : "matches"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="h-7 w-7 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-zinc-300 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
        <div className="relative z-10 flex flex-col max-w-[1320px] mx-auto">
          {/* Popular Questions */}
          {!searchTerm && (
            <div className="relative z-10 max-w-[1320px] px-5 sm:px-8 py-16">
              <ScrollReveal variant="clipUp">
                <p className="text-base font-semibold uppercase tracking-[0.22em] text-zinc-400 text-center mb-12">
                  Popular Questions
                </p>
              </ScrollReveal>
              <StaggerGroup
                staggerDelay={0.09}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8"
              >
                {popularQuestions.map((q, index) => (
                  <StaggerItem key={q.question} variant="rise" className="h-full">
                    <article className="h-full min-h-[250px] sm:min-h-[280px] border-l border-white/25 pl-5 sm:pl-6 flex flex-col justify-between gap-10">
                      <h3 className="text-xl sm:text-2xl font-normal tracking-tight text-white leading-snug">
                        {q.question}
                      </h3>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-zinc-400">
                        {q.answer}
                      </p>
                      <span className="text-3xl sm:text-4xl font-light tracking-tight text-white tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          )}

          {/* FAQ Categories */}
          <div className="relative z-10  max-w-5xl px-5 sm:px-8 pb-20 pt-6">
            {filteredFAQ.length === 0 ? (
              <div className="rounded-2xl bg-[#101014] text-center py-14 px-6">
                <HelpCircle className="mx-auto h-10 w-10 text-zinc-400 mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No results found</h3>
                <p className="text-sm text-zinc-400">Try searching with different keywords</p>
              </div>
            ) : (
              <StaggerGroup className="space-y-16">
                {filteredFAQ.map((category, categoryIndex) => (
                  <StaggerItem key={category.category} variant="rise">
                    <section className="pt-8 first:pt-0">
                      {/* Top editorial header matching Image 2 */}
                      <div className="flex items-center justify-between text-xs font-normal tracking-wider text-zinc-500 mb-6 tabular-nums">
                        <span>{String(categoryIndex + 1).padStart(2, "0")}</span>
                        <span>
                          {String(category.questions.length).padStart(2, "0")} ITEMS
                        </span>
                      </div>

                      <div className="mb-10">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal uppercase tracking-tight text-white">
                          {category.category}
                        </h2>
                        {/* <p className="mt-1 pl-8 sm:pl-20 italic font-serif text-lg sm:text-xl text-zinc-400 font-normal">
                          ( {category.category.toLowerCase()} )
                        </p> */}
                      </div>

                      {/* Vertical Timeline Accordion List matching Image 2 */}
                      <Accordion type="single" collapsible className="w-full">
                        {category.questions.map((faq, index) => {
                          const isFirst = index === 0;
                          const isLast = index === category.questions.length - 1;

                          return (
                            <AccordionItem
                              key={faq.question}
                              value={`item-${categoryIndex}-${index}`}
                              className="group border-b-0 flex items-stretch gap-3 sm:gap-5"
                            >
                              {/* Vertical line & dot track */}
                              <div
                                aria-hidden="true"
                                className="relative w-4 shrink-0 flex justify-center"
                              >
                                {!isFirst && (
                                  <span className="absolute top-0 h-[13px] w-px bg-white/25" />
                                )}
                                {!isLast && (
                                  <span className="absolute top-[13px] bottom-0 w-px bg-white/25" />
                                )}
                                <span className="relative z-10 mt-[9px] h-2 w-2 rounded-full bg-zinc-400 group-data-[state=open]:bg-white group-data-[state=open]:scale-125 transition-all duration-200" />
                              </div>

                              {/* Numbered Trigger + Answer */}
                              <div
                                className={`flex-1 flex items-start gap-4 sm:gap-6 min-w-0 ${
                                  !isLast ? "pb-8" : "pb-2"
                                }`}
                              >
                                <span className="w-6 shrink-0 pt-[3px] text-sm font-medium text-zinc-400 tabular-nums">
                                  {String(index + 1).padStart(2, "0")}
                                </span>

                                <div className="flex-1 min-w-0">
                                  <AccordionTrigger className="p-0 hover:no-underline text-left items-start gap-4 text-base sm:text-lg font-semibold text-white hover:text-zinc-200 [&>svg]:mt-1 [&>svg]:text-zinc-400">
                                    <span>{faq.question}</span>
                                  </AccordionTrigger>
                                  <AccordionContent className="pt-2.5 pb-0 text-sm leading-relaxed text-zinc-400">
                                    <p>{faq.answer}</p>
                                  </AccordionContent>
                                </div>
                              </div>
                            </AccordionItem>
                          );
                        })}
                      </Accordion>
                    </section>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            )}
          </div>
        </div>
        {/* Contact Support */}
        <div className="relative z-10 bg-gradient-to-b from-transparent via-white/[0.02] to-black/50 text-white">
          <ScrollReveal variant="cinematic" className="container mx-auto px-4 py-16">
            <div className="max-w-3xl mx-auto text-center">
              <MessageCircle className="mx-auto h-12 w-12 text-white mb-6" />
              <h2 className="text-3xl font-bold mb-4">Didn&apos;t find your answer?</h2>
              <p className="text-white/80 mb-8 text-lg">
                Our support team is here to help you with any questions about your BlacVolta Lifestyle Card.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="mailto:blacvolta@gmail.com">
                  <Button variant="outline" size="lg" className="bg-white/10 border-white/20 text-white hover:bg-white hover:text-background">
                    Email Support
                  </Button>
                </Link>
              </div>
            </div>
          </ScrollReveal>
          <button
            onClick={() => {
              window.open("https://wa.me/233540973552", "_blank");
            }}
            className="bg-[#25D366] text-white rounded-full h-14 w-14 fixed bottom-6 right-6 shadow-[0_4px_20px_rgba(37,211,102,0.3)] flex items-center justify-center z-50 transition-transform duration-300 hover:scale-110 active:scale-95"
            aria-label="Contact support on WhatsApp"
          >
            <RiWhatsappFill size={32} />
          </button>
        </div>
      </div>
      <Footer />
    </main>
  );
};

export default FAQ;