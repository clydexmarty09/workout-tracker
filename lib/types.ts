export type Exercise = {
    id: number;
    name: string;
};

export type Workout = {
    id: number;
    name: string;
    label: string | null;
    exercises: Exercise[];
    created_at?: string;
};
