
import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
  restaurant:{ type:mongoose.Schema.Types.ObjectId, ref:"Restaurant"},
  tableNumber:Number,
  capacity:Number
},{timestamps:true});

export default mongoose.model("Table", tableSchema);
