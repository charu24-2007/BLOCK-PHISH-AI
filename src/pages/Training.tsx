import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Shield, Mail, CheckCircle, AlertTriangle, Trophy, AlertCircle, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const TRAINING_SCENARIOS = [
    {
        id: 1,
        type: "Email",
        sender: "security@paypal-update-info.com",
        subject: "URGENT: Your account has been temporarily restricted",
        content: "Dear Customer,\n\nWe noticed unusual activity on your PayPal account. As a security measure, we have temporarily restricted your access. To restore your account, please click the link below and verify your identity within 24 hours.\n\nFailure to do so will result in permanent account closure.\n\nhttps://paypal.com-verify-account.net/login",
        isPhishing: true,
        explanation: "This is a classic phishing email. The sender's email address (paypal-update-info.com) is not an official PayPal domain. The link points to 'paypal.com-verify-account.net', which is a fake domain Designed to look like PayPal. It also creates a false sense of urgency (account closure in 24 hours)."
    },
    {
        id: 2,
        type: "Email",
        sender: "hr@yourcompany.com",
        subject: "Updated 2026 Holiday Schedule",
        content: "Hi Team,\n\nPlease find attached the updated official holiday schedule for the upcoming 2026 calendar year.\n\nLet me know if you have any questions.\n\nBest regards,\nSarah\nHuman Resources",
        attachment: "2026_Holiday_Schedule.pdf",
        isPhishing: false,
        explanation: "This appears to be a legitimate internal communication. The sender domain matches the company, there is no suspicious link, no urgency, and the attachment type (.pdf) in this context is standard."
    },
    {
        id: 3,
        type: "SMS",
        sender: "+1 (800) 555-0199",
        content: "USPS Delivery Alert: Your package could not be delivered due to an incorrect address. Please update your delivery information immediately at https://usps-tracking-update.com/track to avoid package return.",
        isPhishing: true,
        explanation: "This is a \"Smishing\" (SMS Phishing) attack. Official USPS links will always use 'usps.com'. The link provided is a malicious domain designed to steal your personal information or charge a fake re-delivery fee."
    },
    {
        id: 4,
        type: "Email",
        sender: "no-reply@github.com",
        subject: "[GitHub] Please verify your device",
        content: "A new device has signed into your GitHub account.\n\nDevice: Mac (Chrome)\nLocation: San Francisco, CA\nIP Address: 192.168.1.1\n\nIf this was you, you can safely ignore this email. If this was not you, please immediately secure your account by clicking the button below:\n\nhttps://github.com/settings/security",
        isPhishing: false,
        explanation: "This is a legitimate security alert from GitHub. The sender domain is correct (github.com), and the URL points exactly to the official and secure GitHub settings page (https://github.com/settings/security) without any redirects or misspellings."
    },
    {
        id: 5,
        type: "Email",
        sender: "IT_Support@microsoft-office-365.com",
        subject: "Password Expiry Notice",
        content: "Your Office 365 password is set to expire in 2 hours. Please retain your current password by completing the verification process.\n\nClick here to Keep Password Same: http://bit.ly/o365-verify-8912\n\nThank you,\nIT Support Desk",
        isPhishing: true,
        explanation: "This is phishing. The sender domain (microsoft-office-365.com) is unofficial. Legitimate IT departments rarely use generic link shorteners like bit.ly for credential management. The intense urgency (2 hours) is a known social engineering tactic."
    }
];

const Training = () => {
    const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [hasAnswered, setHasAnswered] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [showResults, setShowResults] = useState(false);

    const currentScenario = TRAINING_SCENARIOS[currentScenarioIndex];

    const handleGuess = (guessIsPhishing: boolean) => {
        if (hasAnswered) return;

        const correct = guessIsPhishing === currentScenario.isPhishing;
        setIsCorrect(correct);
        if (correct) {
            setScore(score + 100);
            toast.success("Correct! Great job spotting that.");
        } else {
            toast.error("Incorrect. Review the explanation to learn why.");
        }
        setHasAnswered(true);
    };

    const nextScenario = () => {
        if (currentScenarioIndex < TRAINING_SCENARIOS.length - 1) {
            setCurrentScenarioIndex(currentScenarioIndex + 1);
            setHasAnswered(false);
            setIsCorrect(false);
        } else {
            setShowResults(true);
        }
    };

    const resetTraining = () => {
        setCurrentScenarioIndex(0);
        setScore(0);
        setHasAnswered(false);
        setIsCorrect(false);
        setShowResults(false);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <main className="flex-1 pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-4xl">
                    <div className="text-center mb-10">
                        <Badge className="mb-4" variant="outline">
                            Phishing Awareness
                        </Badge>
                        <h1 className="text-4xl font-bold mb-4">
                            <span className="text-foreground">Gamified</span>{" "}
                            <span className="text-primary">Training</span>
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Test your ability to spot phishing scams out in the wild.
                        </p>
                    </div>

                    {!showResults ? (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between mb-2">
                                <div className="text-sm font-medium text-muted-foreground">
                                    Scenario {currentScenarioIndex + 1} of {TRAINING_SCENARIOS.length}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Trophy className="w-5 h-5 text-warning" />
                                    <span className="font-bold text-lg">{score} pts</span>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary transition-all duration-500"
                                    style={{ width: `${((currentScenarioIndex) / TRAINING_SCENARIOS.length) * 100}%` }}
                                />
                            </div>

                            <Card className="overflow-hidden border-border bg-card shadow-lg">
                                <div className="bg-secondary/50 p-4 border-b border-border flex items-center gap-3">
                                    {currentScenario.type === "Email" ? (
                                        <Mail className="w-5 h-5 text-muted-foreground" />
                                    ) : (
                                        <Mail className="w-5 h-5 text-muted-foreground" />
                                    )}
                                    <div>
                                        <div className="text-sm font-semibold text-foreground">{currentScenario.type}</div>
                                        <div className="text-xs text-muted-foreground">From: {currentScenario.sender}</div>
                                    </div>
                                </div>
                                <div className="p-6">
                                    {currentScenario.subject && (
                                        <h3 className="text-lg font-bold mb-4 text-foreground">Subject: {currentScenario.subject}</h3>
                                    )}
                                    <div className="whitespace-pre-wrap font-mono text-sm text-foreground bg-background p-4 rounded-md border border-border">
                                        {currentScenario.content}
                                    </div>
                                    {currentScenario.attachment && (
                                        <div className="mt-4 flex items-center gap-2 text-sm text-primary font-medium p-3 bg-primary/10 rounded-md border border-primary/20 w-max">
                                            <Shield className="w-4 h-4" />
                                            Attachment: {currentScenario.attachment}
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {!hasAnswered ? (
                                <div className="grid grid-cols-2 gap-4 pt-4">
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        className="h-16 text-lg border-success/50 hover:bg-success/10 hover:text-success"
                                        onClick={() => handleGuess(false)}
                                    >
                                        <CheckCircle className="w-6 h-6 mr-2" />
                                        Legitimate / Safe
                                    </Button>
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        className="h-16 text-lg border-destructive/50 hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => handleGuess(true)}
                                    >
                                        <AlertTriangle className="w-6 h-6 mr-2" />
                                        Phishing Attempt
                                    </Button>
                                </div>
                            ) : (
                                <Card className={`p-6 mt-6 border-2 animate-fade-in ${isCorrect ? 'border-success bg-success/5' : 'border-destructive bg-destructive/5'}`}>
                                    <div className="flex p-2 items-start gap-4">
                                        {isCorrect ? (
                                            <CheckCircle className="w-8 h-8 text-success flex-shrink-0" />
                                        ) : (
                                            <AlertCircle className="w-8 h-8 text-destructive flex-shrink-0" />
                                        )}
                                        <div>
                                            <h3 className={`text-xl font-bold mb-2 ${isCorrect ? 'text-success' : 'text-destructive'}`}>
                                                {isCorrect ? 'Correct!' : 'Incorrect!'} This is {currentScenario.isPhishing ? 'a Phishing attempt' : 'a Legitimate message'}.
                                            </h3>
                                            <p className="text-foreground leading-relaxed">{currentScenario.explanation}</p>

                                            <Button onClick={nextScenario} className="mt-6 bg-primary text-primary-foreground">
                                                {currentScenarioIndex < TRAINING_SCENARIOS.length - 1 ? 'Next Scenario' : 'See Final Results'} <ArrowRight className="w-4 h-4 ml-2" />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            )}
                        </div>
                    ) : (
                        <Card className="p-10 text-center border-border bg-card shadow-xl animate-fade-in">
                            <Trophy className="w-24 h-24 text-warning mx-auto mb-6" />
                            <h2 className="text-3xl font-bold text-foreground mb-4">Training Complete!</h2>
                            <p className="text-xl text-muted-foreground mb-8">
                                You scored <span className="text-primary font-bold">{score}</span> out of <span className="text-primary font-bold">{TRAINING_SCENARIOS.length * 100}</span> points.
                            </p>

                            <div className="max-w-md mx-auto p-4 rounded-lg bg-secondary mb-8">
                                <p className="text-sm text-foreground">
                                    {score === 500 ? "Perfect score! You have an eagle eye for spotting cyber threats." :
                                        score >= 300 ? "Great job! You caught most of the threats, but there's always room for improvement." :
                                            "Keep practicing! Phishing attacks are evolving rapidly, and staying vigilant is key."}
                                </p>
                            </div>

                            <div className="flex justify-center gap-4">
                                <Button onClick={resetTraining} variant="outline" className="h-12 px-6">
                                    Retry Training
                                </Button>
                                <Button onClick={() => window.location.href = '/demo'} className="bg-primary text-primary-foreground h-12 px-6">
                                    Test the AI Engine <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </div>
                        </Card>
                    )}

                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Training;
