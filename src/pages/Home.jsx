import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Lightbulb, Rocket, Sparkles, ArrowRight, Loader2, Copy, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function Home() {
  const [step, setStep] = useState("start");
  const [userInput, setUserInput] = useState("");
  const [ideas, setIdeas] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [marketingData, setMarketingData] = useState(null);
  const [finalPrompt, setFinalPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateIdeas = async () => {
    setLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Jsi expert na AI nástroje a startupy. Uživatel chce brainstormovat nápady na AI nástroje.
        
Kontext od uživatele: "${userInput || 'Obecné AI nástroje pro byznys'}"

Vygeneruj 4 konkrétní nápady na zpeněžitelné AI nástroje. Každý nápad musí být praktický a realistický.

Odpověz JSON podle tohoto schématu:
{
  "ideas": [
    {
      "title": "Název nástroje",
      "description": "Stručný popis (2-3 věty)",
      "target_audience": "Pro koho je to určené",
      "monetization": "Jak to zpeněžit",
      "why_it_works": "Proč to bude fungovat"
    }
  ]
}`,
        response_json_schema: {
          type: "object",
          properties: {
            ideas: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  target_audience: { type: "string" },
                  monetization: { type: "string" },
                  why_it_works: { type: "string" }
                }
              }
            }
          }
        }
      });

      setIdeas(result.ideas);
      setStep("ideas");
    } catch (error) {
      toast.error("Chyba při generování nápadů");
    }
    setLoading(false);
  };

  const generateMarketing = async (idea) => {
    setSelectedIdea(idea);
    setLoading(true);
    setStep("loading");
    
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Jsi marketingový expert. Pro tento AI nástroj vytvoř kompletní marketingovou strategii:

Název: ${idea.title}
Popis: ${idea.description}
Cílová skupina: ${idea.target_audience}

Vytvoř:
1. 5 konkrétních marketingových taktik
2. 3 hlavní prodejní argumenty (USPs)
3. 5 nápadů na viral content
4. Doporučené kanály pro propagaci

Odpověz JSON podle tohoto schématu:
{
  "marketing_tactics": ["taktika 1", "taktika 2", ...],
  "usps": ["USP 1", "USP 2", "USP 3"],
  "viral_ideas": ["nápad 1", "nápad 2", ...],
  "channels": ["kanál 1", "kanál 2", ...]
}`,
        response_json_schema: {
          type: "object",
          properties: {
            marketing_tactics: {
              type: "array",
              items: { type: "string" }
            },
            usps: {
              type: "array",
              items: { type: "string" }
            },
            viral_ideas: {
              type: "array",
              items: { type: "string" }
            },
            channels: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setMarketingData(result);
      setStep("marketing");
    } catch (error) {
      toast.error("Chyba při generování marketingu");
      setStep("ideas");
    }
    setLoading(false);
  };

  const generatePromptForCoder = async () => {
    setLoading(true);
    
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Jsi expert na psaní promptů pro AI kodéry. Vytvoř PERFEKTNÍ, DETAILNÍ prompt pro base44 AI kodéra.

Informace o nástroji:
Název: ${selectedIdea.title}
Popis: ${selectedIdea.description}
Cílová skupina: ${selectedIdea.target_audience}
Zpeněžení: ${selectedIdea.monetization}

Marketingové USPs:
${marketingData.usps.join('\n')}

DŮLEŽITÉ: Prompt musí být:
- V češtině
- Extrémně detailní a specifický
- Obsahovat všechny funkce a features
- Popsat přesné UI/UX požadavky
- Zahrnout databázové entity
- Vysvětlit workflow aplikace
- Být napsaný tak, aby AI kodér vytvořil kompletní, použitelnou aplikaci na první pokus

Vytvoř tento perfektní prompt jako jednu souvislou větu/odstavec.`,
        response_json_schema: {
          type: "object",
          properties: {
            prompt: { type: "string" }
          }
        }
      });

      setFinalPrompt(result.prompt);
      setStep("prompt");
      
      // Uložit do databáze
      await base44.entities.IdeaSession.create({
        idea_title: selectedIdea.title,
        idea_description: selectedIdea.description,
        target_audience: selectedIdea.target_audience,
        monetization: selectedIdea.monetization,
        marketing_ideas: marketingData.marketing_tactics,
        final_prompt: result.prompt,
        status: "completed"
      });
      
    } catch (error) {
      toast.error("Chyba při generování promptu");
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(finalPrompt);
    setCopied(true);
    toast.success("Prompt zkopírován!");
    setTimeout(() => setCopied(false), 2000);
  };

  const resetApp = () => {
    setStep("start");
    setUserInput("");
    setIdeas([]);
    setSelectedIdea(null);
    setMarketingData(null);
    setFinalPrompt("");
    setCopied(false);
  };

  const colors = ["bg-yellow-400", "bg-pink-400", "bg-blue-400", "bg-green-400"];

  return (
    <div className="min-h-screen bg-[#FAFAF9] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="inline-block bg-black text-white px-6 py-3 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] mb-6 -rotate-1">
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
              AI NÁPAD GENERÁTOR
            </h1>
          </div>
          <p className="text-xl font-bold max-w-2xl">
            Vytvoř milionový AI nástroj ve 3 krocích → Nápad → Marketing → Kód
          </p>
        </div>

        {/* START */}
        {step === "start" && (
          <div className="space-y-6">
            <Card className="border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] bg-white p-8 rotate-0 hover:rotate-1 transition-transform">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="bg-yellow-400 p-3 border-4 border-black">
                    <Lightbulb className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-black uppercase">KROK 1: TVŮJ NÁPAD</h2>
                </div>
                
                <Textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="Napiš něco o tom, jaký typ AI nástroje tě zajímá... (nebo nech prázdné pro obecné nápady)"
                  className="border-4 border-black text-lg p-4 font-bold min-h-[120px] focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:outline-none"
                />
                
                <Button
                  onClick={generateIdeas}
                  disabled={loading}
                  className="w-full bg-pink-400 hover:bg-pink-500 text-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] font-black text-xl py-7 uppercase hover:translate-x-1 hover:translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                      GENERUJI NÁPADY...
                    </>
                  ) : (
                    <>
                      GENERUJ 4 NÁPADY
                      <Sparkles className="w-6 h-6 ml-3" />
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* IDEAS */}
        {step === "ideas" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-black uppercase">VYBER SI NÁPAD</h2>
              <Button
                onClick={() => setStep("start")}
                variant="outline"
                className="border-4 border-black font-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
              >
                ← ZPĚT
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {ideas.map((idea, index) => (
                <Card
                  key={index}
                  className={`border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${colors[index]} p-6 cursor-pointer hover:-rotate-1 hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-all`}
                  onClick={() => generateMarketing(idea)}
                >
                  <div className="space-y-4">
                    <h3 className="text-2xl font-black uppercase">{idea.title}</h3>
                    <p className="font-bold text-black/80">{idea.description}</p>
                    
                    <div className="space-y-2">
                      <div className="bg-white border-3 border-black p-3">
                        <p className="font-bold text-sm">🎯 {idea.target_audience}</p>
                      </div>
                      <div className="bg-white border-3 border-black p-3">
                        <p className="font-bold text-sm">💰 {idea.monetization}</p>
                      </div>
                      <div className="bg-black text-white p-3">
                        <p className="font-bold text-sm">✨ {idea.why_it_works}</p>
                      </div>
                    </div>

                    <Button className="w-full bg-black hover:bg-black/90 text-white border-4 border-black font-black uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                      VYBRAT TENTO NÁPAD
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* LOADING */}
        {step === "loading" && (
          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
            <div className="bg-blue-400 p-8 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] animate-pulse">
              <Loader2 className="w-16 h-16 animate-spin" />
            </div>
            <h2 className="text-3xl font-black uppercase">GENERUJI MARKETING...</h2>
          </div>
        )}

        {/* MARKETING */}
        {step === "marketing" && marketingData && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-black uppercase mb-2">MARKETINGOVÁ STRATEGIE</h2>
                <p className="text-xl font-bold text-black/70">pro {selectedIdea.title}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* USPs */}
              <Card className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-yellow-400 p-6">
                <h3 className="text-2xl font-black uppercase mb-4 flex items-center gap-2">
                  <div className="bg-black text-white p-2 border-2 border-black">💎</div>
                  PRODEJNÍ ARGUMENTY
                </h3>
                <div className="space-y-3">
                  {marketingData.usps.map((usp, i) => (
                    <div key={i} className="bg-white border-3 border-black p-4">
                      <p className="font-bold">{usp}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Channels */}
              <Card className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-green-400 p-6">
                <h3 className="text-2xl font-black uppercase mb-4 flex items-center gap-2">
                  <div className="bg-black text-white p-2 border-2 border-black">📢</div>
                  KANÁLY PROPAGACE
                </h3>
                <div className="space-y-3">
                  {marketingData.channels.map((channel, i) => (
                    <div key={i} className="bg-white border-3 border-black p-4">
                      <p className="font-bold">{channel}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Marketing Tactics */}
              <Card className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-pink-400 p-6">
                <h3 className="text-2xl font-black uppercase mb-4 flex items-center gap-2">
                  <div className="bg-black text-white p-2 border-2 border-black">🎯</div>
                  MARKETINGOVÉ TAKTIKY
                </h3>
                <div className="space-y-3">
                  {marketingData.marketing_tactics.map((tactic, i) => (
                    <div key={i} className="bg-white border-3 border-black p-4">
                      <p className="font-bold">{tactic}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Viral Ideas */}
              <Card className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-blue-400 p-6">
                <h3 className="text-2xl font-black uppercase mb-4 flex items-center gap-2">
                  <div className="bg-black text-white p-2 border-2 border-black">🚀</div>
                  VIRÁLNÍ NÁPADY
                </h3>
                <div className="space-y-3">
                  {marketingData.viral_ideas.map((idea, i) => (
                    <div key={i} className="bg-white border-3 border-black p-4">
                      <p className="font-bold">{idea}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Button
              onClick={generatePromptForCoder}
              disabled={loading}
              className="w-full bg-black hover:bg-black/90 text-white border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] font-black text-2xl py-8 uppercase hover:translate-x-1 hover:translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-8 h-8 mr-3 animate-spin" />
                  VYTVÁŘÍM PROMPT...
                </>
              ) : (
                <>
                  VYGENERUJ PROMPT PRO AI KODÉRA
                  <Rocket className="w-8 h-8 ml-3" />
                </>
              )}
            </Button>
          </div>
        )}

        {/* FINAL PROMPT */}
        {step === "prompt" && (
          <div className="space-y-6">
            <div className="bg-green-400 border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] p-8 -rotate-1">
              <div className="flex items-center gap-4 mb-4">
                <CheckCircle className="w-12 h-12" />
                <div>
                  <h2 className="text-4xl font-black uppercase">HOTOVO!</h2>
                  <p className="text-xl font-bold">Tvůj perfektní prompt pro base44 AI kodéra</p>
                </div>
              </div>
            </div>

            <Card className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-white p-8">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-black uppercase">ZKOPÍRUJ A VLOŽ DO BASE44</h3>
                  <Button
                    onClick={copyToClipboard}
                    className={`${copied ? 'bg-green-400' : 'bg-yellow-400'} hover:bg-yellow-500 text-black border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] font-black uppercase`}
                  >
                    {copied ? (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        ZKOPÍROVÁNO!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5 mr-2" />
                        KOPÍROVAT
                      </>
                    )}
                  </Button>
                </div>

                <div className="bg-gray-50 border-4 border-black p-6 max-h-[500px] overflow-y-auto">
                  <p className="font-bold text-lg leading-relaxed whitespace-pre-wrap">
                    {finalPrompt}
                  </p>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={copyToClipboard}
                    className="flex-1 bg-pink-400 hover:bg-pink-500 text-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] font-black text-xl py-6 uppercase"
                  >
                    <Copy className="w-6 h-6 mr-2" />
                    KOPÍROVAT PROMPT
                  </Button>
                  
                  <Button
                    onClick={resetApp}
                    className="flex-1 bg-blue-400 hover:bg-blue-500 text-black border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] font-black text-xl py-6 uppercase"
                  >
                    <Sparkles className="w-6 h-6 mr-2" />
                    NOVÝ NÁPAD
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] bg-yellow-400 p-6">
              <h3 className="text-xl font-black uppercase mb-3">🎯 CO TEĎ?</h3>
              <ol className="space-y-2 font-bold">
                <li>1. Zkopíruj prompt výše</li>
                <li>2. Otevři base44.com</li>
                <li>3. Vytvoř novou aplikaci</li>
                <li>4. Vlož prompt do AI kodéra</li>
                <li>5. Sleduj, jak se tvůj nástroj tvoří!</li>
              </ol>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}