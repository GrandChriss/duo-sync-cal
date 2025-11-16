import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const authSchema = z.object({
  email: z.string().email("Neteisingas el. pašto adresas"),
  password: z.string().min(6, "Slaptažodis turi būti bent 6 simbolių"),
  fullName: z.string().min(2, "Vardas ir pavardė turi būti bent 2 simbolių").optional(),
});

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validation = authSchema.parse({
        email,
        password,
        fullName: isLogin ? undefined : fullName,
      });

      const { error } = isLogin
        ? await signIn(validation.email, validation.password)
        : await signUp(validation.email, validation.password, validation.fullName!);

      if (error) {
        toast({
          title: "Klaida",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Sėkmingai",
          description: isLogin ? "Sėkmingai prisijungta" : "Paskyra sukurta sėkmingai",
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validacijos klaida",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{isLogin ? "Sveiki sugrįžę" : "Sukurti paskyrą"}</CardTitle>
          <CardDescription>
            {isLogin
              ? "Prisijunkite, kad pasiektumėte bendrą kalendorių"
              : "Užsiregistruokite, kad pradėtumėte naudoti bendrą kalendorių"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="fullName">Vardas ir pavardė</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Įveskite vardą ir pavardę"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={!isLogin}
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">El. paštas</Label>
              <Input
                id="email"
                type="email"
                placeholder="Įveskite el. paštą"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Slaptažodis</Label>
              <Input
                id="password"
                type="password"
                placeholder="Įveskite slaptažodį"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Kraunama..." : isLogin ? "Prisijungti" : "Registruotis"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin
                ? "Neturite paskyros? Registruotis"
                : "Jau turite paskyrą? Prisijungti"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
