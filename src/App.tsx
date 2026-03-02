import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Loader2, Image as ImageIcon, Wand2, Edit2 } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = async () => {
    if (!editPrompt.trim() || !imageUrl) return;
    
    setIsEditing(true);
    setError(null);
    
    try {
      const base64Data = imageUrl.split(',')[1];
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: 'image/png',
              },
            },
            {
              text: editPrompt,
            },
          ],
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          setImageUrl(`data:image/png;base64,${base64EncodeString}`);
          foundImage = true;
          setEditPrompt('');
          break;
        }
      }

      if (!foundImage) {
        setError("No image was returned by the model during editing.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while editing the image.");
    } finally {
      setIsEditing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: prompt,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
          },
        },
      });

      let foundImage = false;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64EncodeString = part.inlineData.data;
          setImageUrl(`data:image/png;base64,${base64EncodeString}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) {
        setError("No image was returned by the model.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while generating the image.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl flex items-center justify-center gap-3">
            <Wand2 className="w-10 h-10 text-emerald-500" />
            Nano Banana
          </h1>
          <p className="mt-4 text-lg text-zinc-600">
            Generate high-quality images from text descriptions instantly.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
          <div className="flex flex-col gap-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to see... (e.g. A futuristic city at sunset, cyberpunk style)"
              className="w-full p-4 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all resize-none h-32 text-zinc-800 placeholder:text-zinc-400"
              disabled={isGenerating || isEditing}
            />
            <button
              onClick={handleGenerate}
              disabled={isGenerating || isEditing || !prompt.trim()}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-medium py-4 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <ImageIcon className="w-5 h-5" />
                  Generate Image
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm">
            {error}
          </div>
        )}

        {imageUrl && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-hidden rounded-xl border border-zinc-100">
              <img
                src={imageUrl}
                alt={prompt}
                referrerPolicy="no-referrer"
                className="w-full h-auto"
              />
            </div>
            
            <div className="flex flex-col gap-4 pt-2 border-t border-zinc-100">
              <h3 className="text-sm font-medium text-zinc-900 flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-emerald-600" />
                Edit this image
              </h3>
              <textarea
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="What would you like to change? (e.g. Make it nighttime, add a red car)"
                className="w-full p-4 rounded-xl border border-zinc-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all resize-none h-24 text-zinc-800 placeholder:text-zinc-400 text-sm"
                disabled={isEditing || isGenerating}
              />
              <button
                onClick={handleEdit}
                disabled={isEditing || isGenerating || !editPrompt.trim()}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isEditing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Applying Changes...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    Apply Changes
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
