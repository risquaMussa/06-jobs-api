import Job from "../models/Job.js";
import { StatusCodes } from "http-status-codes";
import { BadRequestError } from "../errors/index.js";

const getAllJobs = async (_req, res) => {
  const jobs = await Job.find({ createdBy: _req.user.userId }).sort(
    "createdAt"
  );
  res.status(StatusCodes.OK).json({ jobs, count: jobs.length });

  //res.send("get all jobs ");
};

const getJob = async (_req, res) => {
  const {
    user: { userId },
    params: { id: jobId },
  } = _req;
  const job = await Job.findOne({
    _id: jobId,
    createdBy: userId,
  });
  if (!job) {
    throw new NotFoundError(`No job with id ${jobId}`);
  }
  res.status(StatusCodes.OK).json({ job });

  //res.send("get job");
};

const createJob = async (req, res, next) => {
  try {
    const { company, position } = req.body;
    if (!company || !position) {
      throw new BadRequestError("Please provide company and position");
    }
    const job = await Job.create({
      company,
      position,
      createdBy: req.user.userId,
    });
    res.status(StatusCodes.CREATED).json({ job });
  } catch (err) {
    next(err);
  }
};

const updateJob = async (_req, res) => {
  const { company, position } = _req.body;
  if (!company || !position) {
    throw new BadRequestError("Please provide company and position");
  }
  res.status(StatusCodes.OK).send("update job");

  //res.send("update job");
};

const deleteJob = async (_req, res) => {
  const {
    user: { userId },
    params: { id: jobId },
  } = _req;
  const job = await Job.findOneAndRemove({
    _id: jobId,
    createdBy: userId,
  });
  if (!job) {
    throw new NotFoundError(`No job with id ${jobId}`);
  }
  res.status(StatusCodes.OK).json({ job });

  //res.send("delete job");
};

export { getAllJobs, getJob, createJob, updateJob, deleteJob };
