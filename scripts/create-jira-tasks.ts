/**
 * Jira Task Creation Script for Marketplace Project
 *
 * This script creates Jira tasks for the completed features of the marketplace project.
 * Tasks are grouped by category with sub-tasks for each completed item.
 *
 * Prerequisites:
 * 1. Install dependencies: npm install axios dotenv
 * 2. Create a .env file with your Jira credentials (see .env.jira.example)
 * 3. Run: npx ts-node scripts/create-jira-tasks.ts
 */

import axios, { AxiosInstance } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.jira' });

// Configuration from environment variables
const JIRA_BASE_URL = process.env.JIRA_BASE_URL!; // e.g., https://your-domain.atlassian.net
const JIRA_EMAIL = process.env.JIRA_EMAIL!;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN!;
const JIRA_PROJECT_KEY = process.env.JIRA_PROJECT_KEY!; // e.g., MARKET

// Jira issue types - adjust based on your Jira configuration
const ISSUE_TYPE = {
  EPIC: 'Epic',
  STORY: 'Story',
  TASK: 'Task',
  SUBTASK: 'Sub-task',
};

// Completed features grouped by category
const COMPLETED_FEATURES = {
  'Authentication System': {
    description: 'Complete authentication system with NextAuth.js, role-based access control, and session management.',
    subtasks: [
      'User registration with validation',
      'User login with NextAuth.js',
      'Password hashing with bcrypt',
      'Session management with JWT',
      'Protected routes implementation',
      'Role-based access control (BUYER, SELLER, ADMIN)',
    ],
  },
  'Customer Features': {
    description: 'Full customer-facing features including product browsing, cart, checkout, and order management.',
    subtasks: [
      'Homepage with featured products',
      'Products listing page',
      'Product detail page with image gallery',
      'Add to cart functionality',
      'Shopping cart page',
      'Checkout flow with address selection',
      'Payment method selection (KPay, Wave, COD)',
      'Order creation with transaction safety',
      'Order history page',
      'Order detail page',
      'Product stock management',
    ],
  },
  'Seller Features': {
    description: 'Seller portal with dashboard, product management, and multi-vendor support.',
    subtasks: [
      'Seller registration page',
      'Seller profile creation',
      'Seller dashboard with statistics',
      'Product listing display',
      'Multi-vendor support',
      'Commission calculation (10%)',
      'Payment method setup (KPay, Wave)',
    ],
  },
  'UI Components Library': {
    description: 'Reusable UI component library built with React and Tailwind CSS.',
    subtasks: [
      'Reusable Button component',
      'Input component with labels and errors',
      'Card components (Card, CardHeader, CardContent, CardFooter)',
      'Select component',
      'Textarea component',
      'Responsive header with navigation',
      'Mobile-friendly menu',
      'Cart icon with count badge',
    ],
  },
  'Database & Data Management': {
    description: 'Complete Prisma schema with all models and relationships for the marketplace.',
    subtasks: [
      'Complete Prisma schema',
      'User model',
      'SellerProfile model',
      'Product model',
      'Category model (with hierarchical support)',
      'CartItem model',
      'Order model',
      'OrderItem model',
      'Address model',
      'PaymentProof model',
      'PlatformSettings model',
      'Database relationships configured',
      'Cascade deletes implemented',
    ],
  },
  'State Management': {
    description: 'Zustand-based state management with localStorage persistence.',
    subtasks: [
      'Zustand cart store',
      'LocalStorage persistence',
      'Add/remove/update cart items',
      'Cart total calculations',
      'Stock validation in cart',
    ],
  },
  'API Routes': {
    description: 'RESTful API endpoints for user, seller, and order management.',
    subtasks: [
      'POST /api/register - User registration',
      'POST /api/auth/[...nextauth] - Authentication',
      'POST /api/seller/register - Seller registration',
      'POST /api/orders - Create order',
      'GET /api/orders - Get user orders',
    ],
  },
  'Documentation': {
    description: 'Complete educational documentation covering all aspects of the marketplace.',
    subtasks: [
      'Complete educational documentation (7 parts)',
      'Part 1: Project Setup & Configuration',
      'Part 2: Authentication System',
      'Part 3: UI Components Library',
      'Part 4: Database & Models',
      'Part 5: Product System',
      'Part 6: Shopping Cart & Checkout',
      'Part 7: Seller Features',
      'Each part includes detailed comments and explanations',
    ],
  },
};

interface JiraIssue {
  key: string;
  id: string;
  self: string;
}

interface CreateIssueResponse {
  id: string;
  key: string;
  self: string;
}

class JiraClient {
  private client: AxiosInstance;

  constructor() {
    const auth = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');

    this.client = axios.create({
      baseURL: `${JIRA_BASE_URL}/rest/api/3`,
      headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Create a parent issue (Story or Epic)
   */
  async createParentIssue(
    summary: string,
    description: string,
    issueType: string = ISSUE_TYPE.STORY
  ): Promise<CreateIssueResponse> {
    const payload = {
      fields: {
        project: {
          key: JIRA_PROJECT_KEY,
        },
        summary,
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: description,
                },
              ],
            },
          ],
        },
        issuetype: {
          name: issueType,
        },
        labels: ['marketplace', 'completed'],
      },
    };

    const response = await this.client.post('/issue', payload);
    console.log(`✅ Created ${issueType}: ${response.data.key} - ${summary}`);
    return response.data;
  }

  /**
   * Create a sub-task under a parent issue
   */
  async createSubTask(
    parentKey: string,
    summary: string
  ): Promise<CreateIssueResponse> {
    const payload = {
      fields: {
        project: {
          key: JIRA_PROJECT_KEY,
        },
        parent: {
          key: parentKey,
        },
        summary,
        issuetype: {
          name: ISSUE_TYPE.SUBTASK,
        },
        labels: ['marketplace', 'completed'],
      },
    };

    const response = await this.client.post('/issue', payload);
    console.log(`  ✅ Created Sub-task: ${response.data.key} - ${summary}`);
    return response.data;
  }

  /**
   * Transition an issue to Done status
   * Note: Transition IDs vary by Jira configuration
   */
  async transitionToDone(issueKey: string): Promise<void> {
    try {
      // First, get available transitions
      const transitionsResponse = await this.client.get(`/issue/${issueKey}/transitions`);
      const transitions = transitionsResponse.data.transitions;

      // Find the "Done" transition
      const doneTransition = transitions.find(
        (t: { name: string }) =>
          t.name.toLowerCase() === 'done' ||
          t.name.toLowerCase() === 'closed' ||
          t.name.toLowerCase() === 'complete'
      );

      if (doneTransition) {
        await this.client.post(`/issue/${issueKey}/transitions`, {
          transition: { id: doneTransition.id },
        });
        console.log(`  ✅ Transitioned ${issueKey} to Done`);
      } else {
        console.log(`  ⚠️ Could not find Done transition for ${issueKey}`);
      }
    } catch (error) {
      console.log(`  ⚠️ Failed to transition ${issueKey}: ${error}`);
    }
  }

  /**
   * Get all issue types available in the project
   */
  async getIssueTypes(): Promise<void> {
    const response = await this.client.get(`/project/${JIRA_PROJECT_KEY}`);
    console.log('Available issue types:', response.data.issueTypes?.map((t: { name: string }) => t.name));
  }
}

async function createAllTasks(): Promise<void> {
  console.log('🚀 Starting Jira task creation for Marketplace project...\n');
  console.log(`📍 Jira URL: ${JIRA_BASE_URL}`);
  console.log(`📁 Project: ${JIRA_PROJECT_KEY}\n`);

  const jira = new JiraClient();

  // Optionally check available issue types
  // await jira.getIssueTypes();

  const createdIssues: { category: string; parent: CreateIssueResponse; subtasks: CreateIssueResponse[] }[] = [];

  for (const [category, data] of Object.entries(COMPLETED_FEATURES)) {
    console.log(`\n📦 Creating category: ${category}`);
    console.log('─'.repeat(50));

    try {
      // Create parent issue (Story)
      const parent = await jira.createParentIssue(
        `[Completed] ${category}`,
        data.description,
        ISSUE_TYPE.STORY
      );

      const subtasks: CreateIssueResponse[] = [];

      // Create sub-tasks for each completed item
      for (const subtask of data.subtasks) {
        try {
          const createdSubtask = await jira.createSubTask(parent.key, subtask);
          subtasks.push(createdSubtask);

          // Transition sub-task to Done
          await jira.transitionToDone(createdSubtask.key);

          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error: any) {
          console.error(`  ❌ Failed to create sub-task "${subtask}": ${error.message}`);
        }
      }

      // Transition parent to Done after all sub-tasks are done
      await jira.transitionToDone(parent.key);

      createdIssues.push({ category, parent, subtasks });
    } catch (error: any) {
      console.error(`❌ Failed to create category "${category}": ${error.message}`);
    }
  }

  // Print summary
  console.log('\n' + '═'.repeat(50));
  console.log('📊 SUMMARY');
  console.log('═'.repeat(50));

  let totalParents = 0;
  let totalSubtasks = 0;

  for (const issue of createdIssues) {
    console.log(`\n${issue.category}:`);
    console.log(`  Parent: ${issue.parent.key}`);
    console.log(`  Sub-tasks: ${issue.subtasks.length}`);
    totalParents++;
    totalSubtasks += issue.subtasks.length;
  }

  console.log('\n' + '─'.repeat(50));
  console.log(`Total Parent Issues: ${totalParents}`);
  console.log(`Total Sub-tasks: ${totalSubtasks}`);
  console.log(`Total Issues Created: ${totalParents + totalSubtasks}`);
  console.log('\n✨ Done!');
}

// Validation check before running
function validateEnvironment(): boolean {
  const requiredVars = ['JIRA_BASE_URL', 'JIRA_EMAIL', 'JIRA_API_TOKEN', 'JIRA_PROJECT_KEY'];
  const missing = requiredVars.filter(v => !process.env[v]);

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(v => console.error(`   - ${v}`));
    console.error('\nPlease create a .env.jira file with the required variables.');
    console.error('See .env.jira.example for reference.');
    return false;
  }
  return true;
}

// Main execution
if (validateEnvironment()) {
  createAllTasks().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}
