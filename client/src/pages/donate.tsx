import { AiGovOpsLogo } from "@/components/aigovops-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Heart, ExternalLink, Globe, Users, Shield, BookOpen,
  ArrowLeft, Mail, Github, Sparkles
} from "lucide-react";
import { Link } from "wouter";

const MEMBERSHIP_TIERS = [
  {
    name: "Free",
    price: "Free",
    description: "Join the conversation and access public resources",
    features: ["Community forum access", "Public knowledge base", "Monthly newsletter"],
  },
  {
    name: "Supporter",
    price: "$9/mo",
    description: "Support the mission and get exclusive content",
    features: ["All Free benefits", "Exclusive webinars", "Early access to tools", "Supporter badge"],
  },
  {
    name: "Team",
    price: "$49/mo",
    description: "For teams building responsible AI systems",
    features: ["All Supporter benefits", "Team collaboration tools", "Priority support", "Custom training sessions"],
  },
  {
    name: "Sponsor",
    price: "Custom",
    description: "Enterprise-level partnership and sponsorship",
    features: ["All Team benefits", "Advisory board access", "Co-branded research", "Event sponsorship"],
  },
];

const LINKS = {
  website: "https://www.aigovopsfoundation.org/",
  community: "https://community.aigovopsfoundation.org",
  donate: "https://www.aigovopsfoundation.org/",
} as const;

function safeExternalLink(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    // invalid URL
  }
  return "#";
}

export default function DonatePage() {
  return (
    <div className="min-h-screen bg-background" data-testid="page-donate">
      <ScrollArea className="h-screen">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <Link href="/" data-testid="link-back-studio">
              <Button variant="ghost" size="sm" className="gap-1.5 text-[13px]">
                <ArrowLeft className="w-4 h-4" />
                Back to Studio
              </Button>
            </Link>
          </div>

          {/* Hero */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-4">
              <AiGovOpsLogo className="w-16 h-16 text-primary" />
            </div>
            <h1 className="text-xl font-bold text-foreground mb-2" data-testid="text-donate-title">
              AiGovOps Foundation
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              A neutral non-profit promoting policy-as-code for AI, governance-as-code,
              and operational compliance — empowering disadvantaged, rural, poor, and
              native communities through responsible AI governance.
            </p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <Badge variant="secondary" className="text-[11px]">
                <Shield className="w-3 h-3 mr-1" />
                Non-Profit
              </Badge>
              <Badge variant="secondary" className="text-[11px]">
                <Users className="w-3 h-3 mr-1" />
                Open Community
              </Badge>
              <Badge variant="secondary" className="text-[11px]">
                <BookOpen className="w-3 h-3 mr-1" />
                Open Research
              </Badge>
            </div>
          </div>

          {/* Mission */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <h2 className="text-base font-semibold">Our Mission</h2>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                The AiGovOps Foundation operates as a neutral non-profit — similar to the
                FinOps Foundation — bridging researchers, industry professionals, and regulators.
                We build open-source tools and frameworks that make AI governance accessible to everyone,
                with a special focus on communities that are often left behind in the AI revolution.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Co-founded by Bob Rapp and Ken Johnston, the Foundation is committed to ensuring
                that AI systems are fair, transparent, and accountable across all sectors.
              </p>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <a
              href={safeExternalLink(LINKS.website)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-website"
            >
              <Card className="p-4 hover:bg-muted/30 transition-colors cursor-pointer h-full">
                <div className="flex items-center gap-2 mb-1">
                  <Globe className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Website</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground ml-auto" />
                </div>
                <p className="text-[12px] text-muted-foreground">aigovopsfoundation.org</p>
              </Card>
            </a>
            <a
              href={safeExternalLink(LINKS.community)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-community"
            >
              <Card className="p-4 hover:bg-muted/30 transition-colors cursor-pointer h-full">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Community</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground ml-auto" />
                </div>
                <p className="text-[12px] text-muted-foreground">community.aigovopsfoundation.org</p>
              </Card>
            </a>
            <a
              href={safeExternalLink(`mailto:bob.rapp@aigovops.community`)}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-contact"
            >
              <Card className="p-4 hover:bg-muted/30 transition-colors cursor-pointer h-full">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Contact</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground ml-auto" />
                </div>
                <p className="text-[12px] text-muted-foreground">bob.rapp@aigovops.community</p>
              </Card>
            </a>
          </div>

          <Separator className="my-8" />

          {/* Membership Tiers */}
          <div className="mb-12">
            <div className="text-center mb-6">
              <h2 className="text-base font-semibold mb-1" data-testid="text-membership-title">
                Membership Tiers
              </h2>
              <p className="text-sm text-muted-foreground">
                Support AI governance and join a growing community of responsible AI practitioners.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {MEMBERSHIP_TIERS.map((tier, index) => (
                <Card
                  key={tier.name}
                  className={`p-4 flex flex-col ${index === 1 ? "border-primary/30 bg-primary/5 dark:bg-primary/10" : ""}`}
                  data-testid={`tier-${tier.name.toLowerCase()}`}
                >
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold">{tier.name}</span>
                      {index === 1 && <Badge className="text-[9px] h-4 px-1.5">Popular</Badge>}
                    </div>
                    <p className="text-lg font-bold text-primary">{tier.price}</p>
                    <p className="text-[12px] text-muted-foreground mt-1">{tier.description}</p>
                  </div>
                  <ul className="space-y-1.5 flex-1">
                    {tier.features.map((feature) => (
                      <li key={feature} className="text-[12px] text-muted-foreground flex items-start gap-1.5">
                        <Shield className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={safeExternalLink(LINKS.community)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant={index === 1 ? "default" : "secondary"}
                      size="sm"
                      className="w-full mt-4 text-[13px]"
                      data-testid={`btn-join-${tier.name.toLowerCase()}`}
                    >
                      {tier.price === "Free" ? "Join Free" : "Learn More"}
                    </Button>
                  </a>
                </Card>
              ))}
            </div>
          </div>

          {/* Donate CTA */}
          <Card className="border-primary/20 bg-primary/5 dark:bg-primary/10 mb-8">
            <CardContent className="pt-6 text-center">
              <Heart className="w-8 h-8 text-primary mx-auto mb-3" />
              <h2 className="text-base font-semibold mb-2" data-testid="text-donate-cta">
                Support Our Mission
              </h2>
              <p className="text-sm text-muted-foreground max-w-xl mx-auto mb-4 leading-relaxed">
                Your contribution helps us build open-source AI governance tools,
                host community events, and ensure responsible AI reaches every community.
              </p>
              <div className="flex items-center justify-center gap-3">
                <a
                  href={safeExternalLink(LINKS.donate)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="gap-2" data-testid="btn-donate">
                    <Heart className="w-4 h-4" />
                    Donate
                  </Button>
                </a>
                <a
                  href={safeExternalLink(LINKS.community)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" className="gap-2" data-testid="btn-join-community">
                    <Users className="w-4 h-4" />
                    Join Community
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center py-6 text-[11px] text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} AiGovOps Foundation. All rights reserved.</p>
            <p className="mt-1">Built with purpose. Governed with care.</p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
