import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { APP_TITLE, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Copy, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

const TARGET_AUDIENCES = [
  { value: "上司", label: "上司" },
  { value: "クライアント", label: "クライアント" },
  { value: "仲のいい友達", label: "仲のいい友達" },
  { value: "2つ上の先輩", label: "2つ上の先輩" },
] as const;

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [inputText, setInputText] = useState("");
  const [targetAudience, setTargetAudience] = useState<string>("上司");
  const [convertedText, setConvertedText] = useState("");

  const convertMutation = trpc.conversion.convert.useMutation({
    onSuccess: (data) => {
      setConvertedText(data.convertedText);
      toast.success("変換が完了しました");
    },
    onError: (error) => {
      toast.error(error.message || "変換に失敗しました");
    },
  });

  const handleConvert = () => {
    if (!inputText.trim()) {
      toast.error("テキストを入力してください");
      return;
    }
    convertMutation.mutate({
      text: inputText,
      targetAudience: targetAudience as any,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(convertedText);
      toast.success("コピーしました");
    } catch (error) {
      toast.error("コピーに失敗しました");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <Card className="w-full max-w-md mx-4 shadow-lg border-0">
          <CardHeader className="text-center space-y-2">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-primary-foreground" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold">{APP_TITLE}</CardTitle>
            <CardDescription className="text-base">
              メールやDMの文章を、相手に合わせた適切なトーンに変換します
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full h-12 text-base font-medium"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              ログインして始める
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">{APP_TITLE}</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <Button variant="outline" onClick={() => logout()}>
              ログアウト
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8 max-w-5xl">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="text-xl">元の文章</CardTitle>
              <CardDescription>変換したい文章を入力してください</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="例: 明日、梅田集合でいいですか？OKなら、その方向で行きたい。返信しなくていい。もしも他に案があるなら、教えて。"
                className="min-h-[200px] resize-none text-base"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />

              <div className="space-y-3">
                <Label className="text-base font-medium">送信先</Label>
                <RadioGroup value={targetAudience} onValueChange={setTargetAudience}>
                  <div className="grid grid-cols-2 gap-3">
                    {TARGET_AUDIENCES.map((audience) => (
                      <div
                        key={audience.value}
                        className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => setTargetAudience(audience.value)}
                      >
                        <RadioGroupItem value={audience.value} id={audience.value} />
                        <Label
                          htmlFor={audience.value}
                          className="cursor-pointer flex-1 text-base font-normal"
                        >
                          {audience.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>

              <Button
                className="w-full h-12 text-base font-medium"
                onClick={handleConvert}
                disabled={convertMutation.isPending || !inputText.trim()}
              >
                {convertMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    変換中...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    変換する
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="text-xl">変換後の文章</CardTitle>
              <CardDescription>適切なトーンに変換された文章</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="min-h-[200px] p-4 rounded-lg bg-muted/50 border text-base whitespace-pre-wrap">
                {convertedText || "変換結果がここに表示されます"}
              </div>

              <Button
                variant="outline"
                className="w-full h-12 text-base font-medium"
                onClick={handleCopy}
                disabled={!convertedText}
              >
                <Copy className="w-4 h-4 mr-2" />
                コピー
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <ConversionHistory />
        </div>
      </main>
    </div>
  );
}

function ConversionHistory() {
  const { data: history, isLoading } = trpc.conversion.history.useQuery();

  if (isLoading) {
    return (
      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle className="text-xl">変換履歴</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!history || history.length === 0) {
    return (
      <Card className="shadow-lg border-0">
        <CardHeader>
          <CardTitle className="text-xl">変換履歴</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">まだ変換履歴がありません</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-0">
      <CardHeader>
        <CardTitle className="text-xl">変換履歴</CardTitle>
        <CardDescription>最近の変換結果（最大50件）</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.map((item) => (
            <div key={item.id} className="border rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-primary">{item.targetAudience}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(item.createdAt!).toLocaleString("ja-JP")}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground line-clamp-2">{item.originalText}</p>
                <p className="text-sm font-medium line-clamp-2">{item.convertedText}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

