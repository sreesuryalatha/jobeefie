import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles, Save, X, Lightbulb, Info } from 'lucide-react';
import API from '@/services/api';
import { useToast } from '@/components/ui/use-toast';

const ContentEditorModal = ({ isOpen, onClose, moduleId, currentContent, onContentUpdated }) => {
  const [content, setContent] = useState(currentContent || '');
  const [improvementInstructions, setImprovementInstructions] = useState('');
  const [isImproving, setIsImproving] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showAIHelper, setShowAIHelper] = useState(false);
  const { toast } = useToast();

  const handleAIImprovement = async () => {
    if (!content.trim()) {
      toast({
        title: "Error",
        description: "No content to improve. Please add content first.",
        variant: "destructive",
      });
      return;
    }

    setIsImproving(true);
    try {
      const response = await API.post(`/modules/${moduleId}/improve-content`, {
        improvementInstructions: improvementInstructions || 'Enhance clarity, add more examples, improve structure, and make it more engaging'
      });

      if (response.data.success) {
        setContent(response.data.data.content);
        setImprovementInstructions('');
        toast({
          title: "✨ Content Improved!",
          description: "AI has enhanced your content with better clarity and examples.",
        });
      }
    } catch (error) {
      console.error('AI improvement error:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to improve content with AI",
        variant: "destructive",
      });
    } finally {
      setIsImproving(false);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) {
      toast({
        title: "Error",
        description: "Content cannot be empty",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const response = await API.put(`/modules/${moduleId}`, {
        content: content.trim()
      });

      if (response.data.success) {
        toast({
          title: "Success!",
          description: "Module content saved successfully",
        });
        onContentUpdated(content);
        onClose();
      }
    } catch (error) {
      console.error('Save content error:', error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to save content",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const quickSuggestions = [
    "Add more practical examples",
    "Make it more beginner-friendly",
    "Add code snippets and real-world scenarios",
    "Improve structure with better headings",
    "Add visual learning aids and diagrams"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-purple-600" />
            Edit Module Content
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* AI Helper Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowAIHelper(!showAIHelper)}
            className="w-full border-purple-200 hover:bg-purple-50"
          >
            <Lightbulb className="h-4 w-4 mr-2 text-purple-600" />
            {showAIHelper ? 'Hide' : 'Show'} AI Assistant
          </Button>

          {/* AI Helper Section */}
          {showAIHelper && (
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border-2 border-purple-200 space-y-3">
              <div className="flex items-center gap-2 text-purple-900 font-semibold">
                <Sparkles className="h-5 w-5" />
                AI Content Enhancement
              </div>
              
              <Label htmlFor="instructions" className="text-sm text-gray-700">
                Tell AI how to improve the content (optional):
              </Label>
              <Textarea
                id="instructions"
                value={improvementInstructions}
                onChange={(e) => setImprovementInstructions(e.target.value)}
                placeholder="e.g., Add more examples, simplify complex concepts, add diagrams..."
                className="min-h-[80px]"
              />

              {/* Quick Suggestions */}
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Quick Suggestions:</Label>
                <div className="flex flex-wrap gap-2">
                  {quickSuggestions.map((suggestion, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => setImprovementInstructions(suggestion)}
                      className="text-xs"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleAIImprovement}
                disabled={isImproving || !content.trim()}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                {isImproving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    AI is improving your content...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Enhance with AI
                  </>
                )}
              </Button>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-blue-900">
                  💡 AI will analyze your content and enhance it with better clarity, examples, and structure while maintaining technical accuracy.
                </p>
              </div>
            </div>
          )}

          {/* Content Editor */}
          <div className="space-y-2">
            <Label htmlFor="content" className="text-base font-semibold">
              Module Content
            </Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter module content here... (Markdown supported)"
              className="min-h-[400px] font-mono text-sm"
            />
            <p className="text-xs text-gray-500">
              {content.length} characters • Markdown formatting supported
            </p>
          </div>

          {/* Preview */}
          {content && (
            <div className="space-y-2">
              <Label className="text-base font-semibold">Preview:</Label>
              <div className="border rounded-lg p-4 bg-gray-50 max-h-[300px] overflow-y-auto prose prose-sm max-w-none">
                {content.split('\n').map((line, idx) => (
                  <p key={idx}>{line || <br />}</p>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isImproving || isSaving}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isImproving || isSaving || !content.trim()}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ContentEditorModal;
