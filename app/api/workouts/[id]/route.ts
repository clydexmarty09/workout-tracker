// this one is responsible for deleting and updating workouts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getLoggedInUserId } from "@/lib/auth";

// context: { params: Promise<{ id: string }>} gives the dynamic route parameter
// if url is /api/workouts/123 then const { id } await context.params = 123
// this is because the we are already in a dynamic route file
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getLoggedInUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const { id } = await context.params; // extract dynamic route param from URL

    // run the delete query
    // only delete workout if the workout id matches
    // prevents injection of malicious SQL
    // after deleting the row, give thr deleted row back
    const res = await db.query(
      `DELETE FROM workouts
            WHERE id = $1 AND user_id = $2
            RETURNING *`,
      [id, userId],
    );

    // check if anything was deleted
    if (res.rows.length === 0) {
      return NextResponse.json({ error: "Delete failed" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete workout" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getLoggedInUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const { name, label, exerciseIds } = await request.json();
    const { id } = await context.params;

    // stop the request if the name isn't text or contains only spaces
    if (typeof name !== "string" || name.trim() === "") {
      return NextResponse.json(
        { error: "Workout anme is required" },
        { status: 400 },
      );
    }

    if (!Array.isArray(exerciseIds)) {
      return NextResponse.json(
        { error: "Exercises IDs must be a list" },
        { status: 400 },
      );
    }
    // check that each item in exerciseIds is a valid numeric ID
    if (
      !exerciseIds.every(
        (exerciseId) => Number.isInteger(exerciseId) && exerciseId > 0,
      )
    ) {
      return NextResponse.json(
        { error: "Invalid exercise ID" },
        { status: 400 },
      );
    }

    const uniqueExerciseIds = [...new Set(exerciseIds)];

    // which submitted exercises IDS belong to the logged in user?
    const ownedExercises = await db.query(
      `SELECT id FROM exercises
      WHERE user_id = $1 AND id = ANY($2)`,
      [userId, uniqueExerciseIds],
    );

    // check whether the query found every submitted exercise
    if (ownedExercises.rows.length !== uniqueExerciseIds.length) {
      return NextResponse.json(
        { error: "One or more exercises are unavailable" },
        { status: 400 },
      );
    }

    const client = await db.connect();

    try {
      await client.query("BEGIN"); // starts a group of database changes
      const res = await client.query(
        `UPDATE workouts
        SET name = $1, label = $2
        WHERE id = $3
        AND user_id = $4
        RETURNING *`,
        [name, label, id, userId],
      );

      if (res.rows.length === 0) {
        await client.query("ROLLBACK"); // cancel database changes since BEGIN
        return NextResponse.json({ error: "Update failed" }, { status: 500 });
      }

      await client.query(
        "DELETE FROM workout_exercises WHERE workout_id = $1",
        [id],
      );

      // creates one assignment per exerciseId.
      for (const exerciseId of uniqueExerciseIds) {
        await client.query(
          `INSERT INTO workout_exercises (workout_id, exercise_id)
          VALUES ($1, $2)
          `,
          [id, exerciseId],
        );
      }

      await client.query("COMMIT"); // saves the whoel group
      return NextResponse.json({ success: true });
    } catch (error) {
      await client.query("ROLLBACK"); // cancels the changes
      throw error;
    } finally {
      client.release();
    }
  } catch {
    return NextResponse.json(
      { error: "Cannot update workout" },
      { status: 404 },
    );
  }
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await getLoggedInUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    }

    const { id } = await context.params;

    const match = await db.query(
      `
      SELECT *
      FROM workouts 
      WHERE id = $1 AND user_id = $2
      `,
      [id, userId],
    );

    if (match.rows.length === 0) {
      return NextResponse.json(
        { error: "Cannot find workout" },
        { status: 404 },
      );
    }

    const getExercises = await db.query(
      `SELECT e.id, e.name
      FROM workout_exercises we
      JOIN exercises e 
        ON e.id =  we.exercise_id
      WHERE we.workout_id = $1`,
      [id],
    );

    return NextResponse.json({
      ...match.rows[0],
      exercises: getExercises.rows,
    });
  } catch {
    return NextResponse.json(
      { error: "Cannot fetch workout" },
      { status: 500 },
    );
  }
}
