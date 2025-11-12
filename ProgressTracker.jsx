import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Trophy, 
  Target,
  BookOpen,
  Award,
  TrendingUp
} from "lucide-react";

const ProgressTracker = ({ enrollment, program, modules = [] }) => {
  const completedModulesCount = enrollment?.completedModules?.length || 0;
  const completedTestsCount = enrollment?.completedTests?.length || 0;
  const totalModules = modules.length || program?.modules?.length || 0;
  const progress = enrollment?.progress || 0;

  console.log('🎯 ProgressTracker rendering:', {
    enrollmentId: enrollment?.id,
    completedModules: enrollment?.completedModules,
    completedModulesCount,
    totalModules,
    completedTests: enrollment?.completedTests,
    completedTestsCount,
    moduleTestScores: enrollment?.moduleTestScores,
    progress,
    status: enrollment?.status,
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'in_progress':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'enrolled':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const renderModuleProgress = () => {
    return modules.map((module, index) => {
      const isCompleted = enrollment?.completedModules?.includes(module.id);
      const hasTestScore = enrollment?.moduleTestScores?.[module.id];
      const testScore = hasTestScore?.score || 0;
      const testPassed = hasTestScore?.passed || false;

      return (
        <div 
          key={module.id}
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="flex-shrink-0">
            {isCompleted && testPassed ? (
              <CheckCircle2 className="h-6 w-6 text-green-500" />
            ) : isCompleted ? (
              <Clock className="h-6 w-6 text-blue-500" />
            ) : (
              <Circle className="h-6 w-6 text-gray-300" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-gray-900 truncate">
              {index + 1}. {module.title}
            </p>
            {hasTestScore && (
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      testPassed ? 'bg-green-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${testScore}%` }}
                  />
                </div>
                <span className={`text-xs font-medium ${
                  testPassed ? 'text-green-600' : 'text-orange-600'
                }`}>
                  {testScore}%
                </span>
              </div>
            )}
          </div>

          {isCompleted && testPassed && (
            <Badge className="bg-green-100 text-green-700 text-xs">
              Passed
            </Badge>
          )}
        </div>
      );
    });
  };

  return (
    <div className="space-y-4">
      {/* Overall Progress Card */}
      <Card className={`border-2 ${getStatusColor(enrollment?.status)}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Overall Progress
            </CardTitle>
            <Badge 
              className={`${getStatusColor(enrollment?.status)} capitalize`}
              variant="outline"
            >
              {enrollment?.status?.replace('_', ' ') || 'Not Started'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Main Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">Completion</span>
              <span className="font-bold text-blue-600">{progress}%</span>
            </div>
            <div className="h-4 bg-gray-200 rounded-full overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 transition-all duration-700 ease-out relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 animate-shimmer" />
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-gray-200">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <BookOpen className="h-4 w-4 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {completedModulesCount}/{totalModules}
              </p>
              <p className="text-xs text-gray-600">Modules</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Target className="h-4 w-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {completedTestsCount}/{totalModules}
              </p>
              <p className="text-xs text-gray-600">Tests</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Trophy className="h-4 w-4 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {enrollment?.isCompleted ? '✓' : '-'}
              </p>
              <p className="text-xs text-gray-600">Completed</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Module-wise Progress */}
      {modules.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Module Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {renderModuleProgress()}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Final Test Status */}
      {progress === 100 && !enrollment?.isCompleted && (
        <Card className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <Award className="h-12 w-12 text-yellow-600 mx-auto mb-3" />
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                🎉 Ready for Final Test!
              </h3>
              <p className="text-sm text-gray-700">
                You've completed all modules. Take the final test to earn your certificate!
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Completion Status */}
      {enrollment?.isCompleted && (
        <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <Trophy className="h-12 w-12 text-green-600 mx-auto mb-3" />
              <h3 className="font-bold text-lg text-gray-900 mb-2">
                🏆 Congratulations!
              </h3>
              <p className="text-sm text-gray-700 mb-3">
                You've completed this program successfully!
              </p>
              {enrollment?.finalTestScore && (
                <Badge className="bg-green-100 text-green-800 text-sm px-4 py-1">
                  Final Score: {enrollment.finalTestScore}%
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProgressTracker;
