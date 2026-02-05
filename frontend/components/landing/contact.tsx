import { MapPin, Phone, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Contact() {
  return (
    <section id="contact" className="py-20 md:py-32 bg-[#39204f]">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-start">
          <div>
            <span className="font-sans text-secondary uppercase tracking-widest text-sm font-medium">
              Visit Us
            </span>
            <h2 className="font-serif text-3xl md:text-5xl text-white mt-4 mb-8 text-balance">
              Come Dine With Us
            </h2>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white mb-1">Location</h3>
                  <p className="font-sans text-white/70">
                    123 Mexican Street, Downtown<br />
                    Los Angeles, CA 90012
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white mb-1">Reservations</h3>
                  <p className="font-sans text-white/70">
                    (555) 123-4567<br />
                    reservations@grupo34.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-white mb-1">Hours</h3>
                  <p className="font-sans text-white/70">
                    Mon - Thu: 11am - 10pm<br />
                    Fri - Sat: 11am - 11pm<br />
                    Sun: 10am - 9pm
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8">
            <h3 className="font-serif text-2xl text-white mb-2">Make a Reservation</h3>
            <p className="font-sans text-white/70 mb-6">
              Book your table and experience authentic Mexican flavors.
            </p>

            <form className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Input 
                  placeholder="Your Name" 
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-primary"
                />
                <Input 
                  type="email"
                  placeholder="Email Address" 
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-primary"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input 
                  type="tel"
                  placeholder="Phone Number" 
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-primary"
                />
                <Input 
                  type="number"
                  placeholder="Number of Guests" 
                  min="1"
                  max="20"
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-primary"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input 
                  type="date"
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-primary"
                />
                <Input 
                  type="time"
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-primary"
                />
              </div>
              <Button 
                type="submit"
                size="lg"
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-sans uppercase tracking-wide"
              >
                Reserve Now
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
