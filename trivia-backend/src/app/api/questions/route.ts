import { NextRequest, NextResponse } from 'next/server';
import { TriviaAPIResponse, GameSettings } from '@/types/trivia';

const OPENTDB_BASE_URL = 'https://opentdb.com/api.php';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const amount = searchParams.get('amount') || '10';
    const difficulty = searchParams.get('difficulty');
    const category = searchParams.get('category');
    const type = searchParams.get('type');
    const token = searchParams.get('token');

    // Build API URL
    const url = new URL(OPENTDB_BASE_URL);
    url.searchParams.append('amount', amount);

    if (difficulty) url.searchParams.append('difficulty', difficulty);
    if (category) url.searchParams.append('category', category);
    if (type) url.searchParams.append('type', type);
    if (token) url.searchParams.append('token', token);

    const response = await fetch(url.toString());
    const data: TriviaAPIResponse = await response.json();

    if (data.response_code !== 0) {
      const errorMessage = getOpenTDBErrorMessage(data.response_code);
      return NextResponse.json(
        { error: errorMessage, code: data.response_code },
        { status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          }
        }
      );
    }

    // Decode HTML entities in the questions
    const decodedResults = data.results.map(question => ({
      ...question,
      question: decodeHtmlEntities(question.question),
      correct_answer: decodeHtmlEntities(question.correct_answer),
      incorrect_answers: question.incorrect_answers.map(decodeHtmlEntities)
    }));

    return NextResponse.json(
      {
        questions: decodedResults,
        total: decodedResults.length
      },
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }
      }
    );

  } catch (error) {
    console.error('Error fetching trivia questions:', error);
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

function getOpenTDBErrorMessage(code: number): string {
  switch (code) {
    case 1:
      return 'No results found. Try different parameters or reduce the number of questions.';
    case 2:
      return 'Invalid parameter. Please check your request settings.';
    case 3:
      return 'Session token not found.';
    case 4:
      return 'Session token empty. Please reset your session.';
    case 5:
      return 'Rate limit exceeded. Please wait a moment before making another request.';
    default:
      return 'Unknown error occurred while fetching questions.';
  }
}

function decodeHtmlEntities(text: string): string {
  const entityMap: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#x27;': "'",
    '&#x2F;': '/',
    '&#39;': "'",
    '&hellip;': '…',
    '&rsquo;': "'",
    '&ldquo;': '"',
    '&rdquo;': '"',
    '&ndash;': '–',
    '&mdash;': '—'
  };

  return text.replace(/&[#\w]+;/g, (entity) => entityMap[entity] || entity);
}