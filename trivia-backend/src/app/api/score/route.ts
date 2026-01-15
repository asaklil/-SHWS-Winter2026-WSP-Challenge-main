import { NextRequest, NextResponse } from 'next/server';
import { ScoreCalculation } from '@/types/trivia';

export async function POST(request: NextRequest) {
  try {
    const { difficulty, isCorrect, timeTaken = 30 }: {
      difficulty: 'easy' | 'medium' | 'hard';
      isCorrect: boolean;
      timeTaken?: number;
    } = await request.json();

    if (!difficulty || typeof isCorrect !== 'boolean') {
      return NextResponse.json(
        { error: 'Missing required fields: difficulty, isCorrect' },
        {
          status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          }
        }
      );
    }

    const scoreCalculation: ScoreCalculation = calculateScore(difficulty, isCorrect, timeTaken);

    return NextResponse.json(
      scoreCalculation,
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }
      }
    );

  } catch (error) {
    console.error('Error calculating score:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      {
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }
      }
    );
  }
}

function calculateScore(
  difficulty: 'easy' | 'medium' | 'hard',
  isCorrect: boolean,
  timeTaken: number
): ScoreCalculation {
  if (!isCorrect) {
    return {
      points: 0,
      isCorrect: false,
      difficulty
    };
  }

  const basePoints = {
    easy: 10,
    medium: 20,
    hard: 30
  };

  let points = basePoints[difficulty];

  // Time bonus: faster answers get more points
  const maxTime = 30; // 30 seconds max
  const timeBonus = Math.max(0, (maxTime - Math.min(timeTaken, maxTime)) / maxTime);
  points += Math.floor(points * timeBonus * 0.5); // Up to 50% bonus for fast answers

  return {
    points,
    isCorrect: true,
    difficulty
  };
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}