import type {
  CreateProjectPayload,
  CreateTaskPayload,
  Project,
  TaskPriority,
  TaskStatus
} from "../types/api";

interface StarterTaskTemplate {
  title: string;
  description: string;
  priority: TaskPriority;
  dueOffsetHours: number;
  reminderLeadMinutes?: number;
  estimatedMinutes: number;
  status?: TaskStatus;
}

export interface StarterPack {
  id: string;
  name: string;
  blurb: string;
  outcome: string;
  project: CreateProjectPayload;
  tasks: StarterTaskTemplate[];
}

export const starterPacks: StarterPack[] = [
  {
    id: "weekly-reset",
    name: "Weekly Reset",
    blurb: "Build a calmer week by clearing the admin, planning, and loose ends first.",
    outcome: "One quick pack to reduce clutter and make the dashboard immediately useful.",
    project: {
      name: "Weekly Reset",
      description: "Keep weekly planning, bills, and follow-ups from piling up."
    },
    tasks: [
      {
        title: "Review the next 7 days on the calendar",
        description: "Check appointments, deadlines, and anything that needs prep before it sneaks up on you.",
        priority: "high",
        dueOffsetHours: 12,
        reminderLeadMinutes: 45,
        estimatedMinutes: 20
      },
      {
        title: "Clear the top 5 inbox or text follow-ups",
        description: "Reply to the messages that will keep nagging at you if they stay open.",
        priority: "medium",
        dueOffsetHours: 24,
        reminderLeadMinutes: 30,
        estimatedMinutes: 25
      },
      {
        title: "Pay or schedule this week's bills",
        description: "Handle anything time-sensitive so money admin does not become a stress spike later.",
        priority: "high",
        dueOffsetHours: 36,
        reminderLeadMinutes: 60,
        estimatedMinutes: 15
      },
      {
        title: "Plan one grocery run or meal block",
        description: "Pick a simple food plan for the next few days so the rest of the week is easier.",
        priority: "medium",
        dueOffsetHours: 48,
        reminderLeadMinutes: 90,
        estimatedMinutes: 30
      }
    ]
  },
  {
    id: "health-reset",
    name: "Health Reset",
    blurb: "Create traction around sleep, food, and movement without overcomplicating it.",
    outcome: "Turns health goals into a short list of tasks you can actually complete this week.",
    project: {
      name: "Health Reset",
      description: "A simple system for movement, food, hydration, and recovery."
    },
    tasks: [
      {
        title: "Block your next workout or walk session",
        description: "Choose one realistic movement block and protect it on the calendar.",
        priority: "high",
        dueOffsetHours: 18,
        reminderLeadMinutes: 60,
        estimatedMinutes: 30
      },
      {
        title: "Grocery check for protein, fruit, and basics",
        description: "Restock the few foods that make better decisions easier during the week.",
        priority: "medium",
        dueOffsetHours: 30,
        reminderLeadMinutes: 90,
        estimatedMinutes: 25
      },
      {
        title: "Set a real sleep cutoff for tonight",
        description: "Pick the time you want screens and work to stop, then treat it like a real appointment.",
        priority: "high",
        dueOffsetHours: 8,
        reminderLeadMinutes: 20,
        estimatedMinutes: 10
      },
      {
        title: "Prep tomorrow's water and quick breakfast",
        description: "Make tomorrow morning easier before the day gets busy.",
        priority: "low",
        dueOffsetHours: 10,
        reminderLeadMinutes: 15,
        estimatedMinutes: 10
      }
    ]
  },
  {
    id: "money-check-in",
    name: "Money Check-In",
    blurb: "Cover the small financial actions that keep money from becoming vague and reactive.",
    outcome: "Adds a low-friction finance routine so the app helps with real life, not just ideas.",
    project: {
      name: "Money Check-In",
      description: "Stay on top of spending, savings, and recurring charges."
    },
    tasks: [
      {
        title: "Review bank balances and card activity",
        description: "Take a quick look at what changed this week so there are no surprises.",
        priority: "high",
        dueOffsetHours: 12,
        reminderLeadMinutes: 45,
        estimatedMinutes: 20
      },
      {
        title: "Log or categorize loose spending",
        description: "Capture the purchases you still remember before the details disappear.",
        priority: "medium",
        dueOffsetHours: 24,
        reminderLeadMinutes: 30,
        estimatedMinutes: 15
      },
      {
        title: "Move money to savings or debt payoff",
        description: "Make one deliberate transfer instead of waiting for a perfect plan.",
        priority: "high",
        dueOffsetHours: 48,
        reminderLeadMinutes: 60,
        estimatedMinutes: 15
      },
      {
        title: "Cancel or flag one recurring charge",
        description: "Review subscriptions and mark the one you should remove or downgrade next.",
        priority: "medium",
        dueOffsetHours: 72,
        reminderLeadMinutes: 120,
        estimatedMinutes: 20
      }
    ]
  },
  {
    id: "home-reset",
    name: "Home Reset",
    blurb: "Knock out the small home tasks that make the whole week feel less heavy.",
    outcome: "Creates visible momentum at home with a short, realistic maintenance pack.",
    project: {
      name: "Home Reset",
      description: "Keep the house functional without needing a full overhaul."
    },
    tasks: [
      {
        title: "Do a 20-minute kitchen reset",
        description: "Clear counters, load dishes, and reset the space you see the most.",
        priority: "medium",
        dueOffsetHours: 12,
        reminderLeadMinutes: 20,
        estimatedMinutes: 20
      },
      {
        title: "Run one full laundry cycle",
        description: "Wash, dry, and fold one load so it does not become three later.",
        priority: "medium",
        dueOffsetHours: 30,
        reminderLeadMinutes: 45,
        estimatedMinutes: 50
      },
      {
        title: "Take out trash and sweep the fridge",
        description: "Handle the fast cleanup tasks that instantly make the place feel lighter.",
        priority: "low",
        dueOffsetHours: 48,
        reminderLeadMinutes: 60,
        estimatedMinutes: 15
      },
      {
        title: "Restock one thing that always runs out",
        description: "Pick the basic item that causes the most friction when it is missing.",
        priority: "low",
        dueOffsetHours: 72,
        reminderLeadMinutes: 120,
        estimatedMinutes: 15
      }
    ]
  },
  {
    id: "deep-work-sprint",
    name: "Deep Work Sprint",
    blurb: "Set up the week so one meaningful piece of work actually gets finished.",
    outcome: "Gives the app a stronger action bias by turning intention into scheduled focus.",
    project: {
      name: "Deep Work Sprint",
      description: "Protect time, define the win, and ship what is still sitting unfinished."
    },
    tasks: [
      {
        title: "Define the one outcome that matters this week",
        description: "Write the clearest possible version of what done looks like.",
        priority: "high",
        dueOffsetHours: 6,
        reminderLeadMinutes: 15,
        estimatedMinutes: 15
      },
      {
        title: "Block a 90-minute focus session",
        description: "Reserve uninterrupted time for the task that moves things forward the most.",
        priority: "high",
        dueOffsetHours: 18,
        reminderLeadMinutes: 30,
        estimatedMinutes: 90
      },
      {
        title: "Finish one unfinished admin task",
        description: "Close the loose end that has been stealing attention in the background.",
        priority: "medium",
        dueOffsetHours: 30,
        reminderLeadMinutes: 45,
        estimatedMinutes: 30
      },
      {
        title: "Write tomorrow's first step before bed",
        description: "Leave yourself a clean starting point so momentum survives overnight.",
        priority: "low",
        dueOffsetHours: 10,
        reminderLeadMinutes: 20,
        estimatedMinutes: 10
      }
    ]
  }
];

export function buildStarterTaskPayloads(
  starterPack: StarterPack,
  projectId: number
): CreateTaskPayload[] {
  return starterPack.tasks.map((template) => {
    const dueDate = addHours(template.dueOffsetHours);

    return {
      title: template.title,
      description: template.description,
      status: template.status ?? "pending",
      priority: template.priority,
      due_date: dueDate,
      project_id: projectId,
      reminder_at:
        typeof template.reminderLeadMinutes === "number"
          ? subtractMinutes(dueDate, template.reminderLeadMinutes)
          : null,
      estimated_minutes: template.estimatedMinutes
    };
  });
}

export function findStarterProjectId(starterPack: StarterPack, projects: Project[]) {
  const normalizedName = normalizeText(starterPack.project.name);
  return projects.find((project) => normalizeText(project.name) === normalizedName)?.id ?? null;
}

export function formatStarterPackSummary(starterPack: StarterPack) {
  const totalMinutes = starterPack.tasks.reduce(
    (minutes, task) => minutes + task.estimatedMinutes,
    0
  );
  const taskLabel = starterPack.tasks.length === 1 ? "task" : "tasks";

  return `${starterPack.tasks.length} ${taskLabel} . about ${totalMinutes} minutes total`;
}

function addHours(hours: number) {
  const value = new Date();
  value.setMinutes(value.getMinutes() + hours * 60);
  return value.toISOString();
}

function subtractMinutes(dateString: string, minutes: number) {
  const value = new Date(dateString);
  value.setMinutes(value.getMinutes() - minutes);
  return value.toISOString();
}

function normalizeText(value: string) {
  return value.trim().toLowerCase();
}
