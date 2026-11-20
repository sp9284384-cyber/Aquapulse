import argparse
import csv


def calculate_errors(csv_path):
    results = []
    with open(csv_path, "r", newline="") as source:
        reader = csv.DictReader(source)
        required = {"reference_tds", "measured_tds"}
        if reader.fieldnames is None or not required.issubset(reader.fieldnames):
            raise ValueError("CSV must include reference_tds and measured_tds columns")
        for line_number, row in enumerate(reader, start=2):
            reference = float(row["reference_tds"])
            measured = float(row["measured_tds"])
            if reference <= 0:
                raise ValueError("reference_tds must be greater than zero on line {}".format(line_number))
            results.append({
                "line": line_number,
                "reference_tds": reference,
                "measured_tds": measured,
                "error_percent": abs(measured - reference) / reference * 100.0,
            })
    if not results:
        raise ValueError("CSV contains no measurement rows")
    return results


def main():
    parser = argparse.ArgumentParser(description="Compare measured TDS against reference-meter readings.")
    parser.add_argument("csv_path", help="CSV containing reference_tds and measured_tds columns")
    args = parser.parse_args()
    results = calculate_errors(args.csv_path)
    for result in results:
        print(
            "row {line}: reference={reference_tds:.1f} ppm, measured={measured_tds:.1f} ppm, "
            "absolute error={error_percent:.2f}%".format(**result)
        )
    mean_error = sum(result["error_percent"] for result in results) / len(results)
    print("Mean absolute percentage error: {:.2f}% ({} samples)".format(mean_error, len(results)))


if __name__ == "__main__":
    main()
