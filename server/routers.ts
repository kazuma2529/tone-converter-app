import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { createConversion, getUserConversions } from "./db";
import { nanoid } from "nanoid";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  conversion: router({
    convert: protectedProcedure
      .input(
        z.object({
          text: z.string().min(1, "テキストを入力してください"),
          targetAudience: z.enum(["上司", "クライアント", "仲のいい友達", "2つ上の先輩"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const systemPrompt = `あなたは日本語の文章トーン変換の専門家です。ユーザーが入力した文章を、指定された対象者に適したトーンに変換してください。

重要な注意事項:
- 拝啓、敬具などの形式的な挨拶は一切含めないでください
- メールの冒頭や末尾の定型文は含めないでください
- 入力された文章の内容だけを、指定された対象者に適したトーンに変換してください
- 変換後の文章のみを出力してください`;

        const userPrompt = `以下の文章を「${input.targetAudience}」に向けたトーンに変換してください。

元の文章:
${input.text}

変換後の文章のみを出力してください。`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          });

          const convertedText = typeof response.choices[0]?.message?.content === "string" 
            ? response.choices[0].message.content 
            : "";

          // Save to database
          await createConversion({
            id: nanoid(),
            userId: ctx.user.id,
            originalText: input.text,
            convertedText,
            targetAudience: input.targetAudience,
          });

          return {
            convertedText,
          };
        } catch (error) {
          console.error("[LLM] Failed to convert text:", error);
          throw new Error("文章の変換に失敗しました");
        }
      }),

    history: protectedProcedure.query(async ({ ctx }) => {
      return await getUserConversions(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
